using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using StorageApi.Data;

namespace StorageApi.Tests;

public sealed class StorageApiFactory : WebApplicationFactory<Program>
{
    private readonly string _databaseName = $"StorageApiTests-{Guid.NewGuid()}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<StorageApiContext>();
            services.RemoveAll<DbContextOptions<StorageApiContext>>();
            services.RemoveAll<IDbContextOptionsConfiguration<StorageApiContext>>();

            var sqlServerServices = services
                .Where(descriptor => descriptor.ImplementationType?.Assembly.GetName().Name ==
                    "Microsoft.EntityFrameworkCore.SqlServer")
                .ToList();

            foreach (var service in sqlServerServices)
            {
                services.Remove(service);
            }

            services.AddDbContext<StorageApiContext>(options =>
                options.UseInMemoryDatabase(_databaseName));
        });
    }
}
