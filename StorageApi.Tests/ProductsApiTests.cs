using System.Net;
using System.Net.Http.Json;
using StorageApi.Models;
using Xunit;

namespace StorageApi.Tests;

public class ProductsApiTests
{
    [Fact]
    public async Task Product_CanBeCreatedReadUpdatedAndDeleted()
    {
        await using var factory = new StorageApiFactory();
        using var client = CreateClient(factory);
        var product = NewProduct("Storage box", 149);

        var createResponse = await client.PostAsJsonAsync("/api/Products", product);

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        var created = await createResponse.Content.ReadFromJsonAsync<Product>();
        Assert.NotNull(created);
        Assert.True(created.Id > 0);
        Assert.Equal(product.Name, created.Name);

        var fetched = await client.GetFromJsonAsync<Product>($"/api/Products/{created.Id}");
        Assert.NotNull(fetched);
        Assert.Equal(created.Id, fetched.Id);

        fetched.Name = "Updated storage box";
        fetched.Count = 8;
        var updateResponse = await client.PutAsJsonAsync($"/api/Products/{fetched.Id}", fetched);
        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);

        var updated = await client.GetFromJsonAsync<Product>($"/api/Products/{fetched.Id}");
        Assert.NotNull(updated);
        Assert.Equal("Updated storage box", updated.Name);
        Assert.Equal(8, updated.Count);

        var deleteResponse = await client.DeleteAsync($"/api/Products/{fetched.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound,
            (await client.GetAsync($"/api/Products/{fetched.Id}")).StatusCode);
    }

    [Fact]
    public async Task UnknownProduct_ReturnsNotFound()
    {
        await using var factory = new StorageApiFactory();
        using var client = CreateClient(factory);

        var getResponse = await client.GetAsync("/api/Products/999");
        var deleteResponse = await client.DeleteAsync("/api/Products/999");

        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, deleteResponse.StatusCode);
    }

    [Fact]
    public async Task UpdatingWithMismatchedId_ReturnsBadRequest()
    {
        await using var factory = new StorageApiFactory();
        using var client = CreateClient(factory);
        var product = NewProduct("Label maker", 299);
        product.Id = 2;

        var response = await client.PutAsJsonAsync("/api/Products/1", product);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    private static Product NewProduct(string name, int price) => new()
    {
        Name = name,
        Price = price,
        Category = "Organization",
        Shelf = "A1",
        Count = 3,
        Description = "Integration test product"
    };

    private static HttpClient CreateClient(StorageApiFactory factory) =>
        factory.CreateClient(new() { BaseAddress = new Uri("https://localhost") });
}
