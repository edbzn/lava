//! Times one step of oxc on one file: `lava-bench-oxc STEP FILE`. One step for each process, as in the programs of lava:
//! the caches that another step leaves behind made parsing up to 60% slower.
use oxc_allocator::Allocator;
use oxc_codegen::{Codegen, CodegenOptions, CommentOptions};
use oxc_mangler::Mangler;
use oxc_minifier::{Minifier, MinifierOptions};
use oxc_parser::{ParseOptions, Parser};
use oxc_semantic::SemanticBuilder;
use oxc_span::SourceType;
use std::{hint::black_box, path::Path, time::Instant};

#[global_allocator]
static ALLOCATOR: mimalloc_safe::MiMalloc = mimalloc_safe::MiMalloc;

fn main() {
    let [step, path] = [1, 2].map(|i| std::env::args().nth(i).expect("STEP FILE"));
    let text = std::fs::read_to_string(&path).unwrap();
    let kind = SourceType::from_path(Path::new(&path)).unwrap();
    let kind = match kind.is_javascript() {
        true if path.contains(".module.js") => SourceType::mjs(),
        true => SourceType::script(),
        false => kind,
    };
    // Parsing is faster without the hashes of names, which only scopes need.
    let options = ParseOptions {
        parse_regular_expression: true,
        enable_ident_hashes: step != "parse",
        ..ParseOptions::default()
    };
    // The comments that lava keeps too: licenses, and those for tools.
    let comments = CommentOptions { normal: false, jsdoc: false, ..CommentOptions::default() };
    let mut times = vec![];
    let mut size = 0;
    // What a step makes is freed after its clock stops.
    for _ in 0..21 {
        let allocator = Allocator::default();
        let start = Instant::now();
        let mut parsed = Parser::new(&allocator, &text, kind).with_options(options).parse();
        let (scoping, privates) = match step.as_str() {
            "parse" => {
                times.push(start.elapsed());
                assert!(black_box(&parsed).diagnostics.is_empty());
                continue;
            }
            "both" => {
                let semantic = SemanticBuilder::new().with_check_syntax_error(true).build(&parsed.program);
                times.push(start.elapsed());
                assert!(black_box(&semantic).diagnostics.is_empty() && parsed.diagnostics.is_empty());
                continue;
            }
            "mangle" => {
                let names = Mangler::new().build(&parsed.program);
                (Some(names.scoping), Some(names.class_private_mappings))
            }
            "minify" => {
                let names = Minifier::new(MinifierOptions::default()).minify(&allocator, &mut parsed.program);
                (names.scoping, names.class_private_mappings)
            }
            _ => panic!("no step {step}"),
        };
        let code = Codegen::new()
            .with_options(CodegenOptions { minify: true, comments: comments.clone(), ..CodegenOptions::default() })
            .with_scoping(scoping)
            .with_private_member_mappings(privates)
            .build(&parsed.program);
        times.push(start.elapsed());
        assert!(parsed.diagnostics.is_empty());
        size = black_box(&code).code.len();
    }
    times.sort();
    println!("{step} {} {size}", times[times.len() / 2].as_micros());
}
