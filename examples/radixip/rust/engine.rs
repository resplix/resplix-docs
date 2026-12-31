use radixip::{EngineVariant, EngineWrapper, Metadata, NodeVariant, RadixEngine};

fn main() -> Result<(), String> {
    let engine = EngineWrapper::new(
        EngineVariant::Standard,
        NodeVariant::NormalRadixNode,
        true,
        Some(1),
    );
    let broad = "192.0.2.0/24".parse().unwrap();
    let narrow = "192.0.2.128/25".parse().unwrap();
    let ipv6 = "2001:db8::/32".parse().unwrap();
    engine.insert(broad, Metadata::new("broad"))?;
    engine.insert(
        narrow,
        Metadata::new("specific").with_attribute("source", "demo"),
    )?;
    engine.insert(ipv6, Metadata::new("ipv6"))?;
    let matched = engine.lookup(&"192.0.2.150".parse().unwrap()).unwrap();
    assert_eq!(matched.value, "specific");
    assert_eq!(
        engine
            .lookup(&"2001:db8::1".parse().unwrap())
            .unwrap()
            .value,
        "ipv6"
    );
    assert!(!engine.contains(&"192.0.2.192/26".parse().unwrap()));
    assert!(engine.contains(&narrow));
    assert!(engine.remove(&narrow).is_some());
    assert_eq!(
        engine
            .lookup(&"192.0.2.150".parse().unwrap())
            .unwrap()
            .value,
        "broad"
    );
    println!("{} prefixes", engine.stats().size);
    Ok(())
}
