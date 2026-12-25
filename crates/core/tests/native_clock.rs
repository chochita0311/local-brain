use localbrain_core::backend::clock;
use serde_json::Value;
#[test]
fn frozen_python_source_timestamps() {
    let cases: Vec<Value> =
        serde_json::from_str(include_str!("fixtures/native-timestamps.json")).unwrap();
    for case in cases {
        let input = case["input"].as_str().unwrap();
        let parsed = clock::parse_iso_datetime(input);
        if case["local"].is_null() {
            assert!(
                parsed.is_none() || parsed.unwrap().utc().is_none(),
                "unexpected admission: {input:?}"
            );
        } else {
            let parsed = parsed.unwrap_or_else(|| panic!("source rejected: {input:?}"));
            assert_eq!(
                parsed.isoformat(),
                case["local"].as_str().unwrap(),
                "local {input:?}"
            );
            assert_eq!(
                parsed.utc().map(clock::isoformat).as_deref(),
                case["utc"].as_str(),
                "UTC {input:?}"
            );
        }
    }
}

#[test]
fn stored_utc_timestamps_parse_like_the_full_iso_grammar() {
    let general = |input: &str| {
        clock::parse_iso_datetime(input.trim()).and_then(clock::ParsedTimestamp::utc)
    };
    let cases: Vec<Value> =
        serde_json::from_str(include_str!("fixtures/native-timestamps.json")).unwrap();
    let mut inputs = cases
        .iter()
        .map(|case| case["input"].as_str().unwrap().to_owned())
        .collect::<Vec<_>>();
    inputs.extend(
        [
            "2026-06-16T05:21:31.683Z",
            "2026-06-16T05:21:31.683000+00:00",
            "2026-06-16T05:21:31Z",
            "2026-06-16T05:21:31+00:00",
            "2026-06-16T05:21:31.6Z",
            "2026-06-16T05:21:31.6831234Z",
            "2026-02-30T05:21:31Z",
            "2026-06-16T24:00:00Z",
            "2026-06-16T23:59:60Z",
            "2026-06-16T05:21:31.683+09:00",
            "2026-06-16 05:21:31Z",
            "0000-06-16T05:21:31Z",
            " 2026-06-16T05:21:31Z",
            "2026-06-16T05:21:31.ZZZZ",
            "2026-06-16T05:21:31.",
            "2026-06-16T05:21:31",
            // A multibyte character across byte 19 is rejected, not sliced.
            "2026-06-16T05:21:3\u{e9}Z",
        ]
        .map(String::from),
    );
    for input in inputs {
        assert_eq!(clock::parse_timestamp(&input), general(&input), "{input:?}");
    }
}
