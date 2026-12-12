use serde_json::json;
use storefront_rs::{
    config::{Config, Provider},
    Category, Client,
};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let directory = tempfile::tempdir()?;
    let config = Config::new(Provider::Local, "demo")
        .with_credentials(json!({ "base_path": directory.path() }));
    let client = Client::new(config).await?;
    let path = client.path_for("demo-user", Category::Uploads, Some("hello.txt"));
    client.upload_bytes(&path, b"hello".to_vec()).await?;
    assert_eq!(client.download_bytes(&path).await?, b"hello");
    println!("{:?}", client.stat(&path).await?);
    client.delete(&path).await?;
    Ok(())
}
