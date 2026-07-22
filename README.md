# Storage API

Storage API is a small inventory-management application built with ASP.NET Core 9 and Entity Framework Core. It provides a responsive browser interface for day-to-day product management, a REST API for integrations, and Swagger documentation for exploring endpoints manually.

## What the app can do

- View inventory totals, stock quantities, and total inventory value
- Search products and filter them by category
- Create, view, update, and delete products
- Organize products by category and shelf
- Access interactive Swagger/OpenAPI documentation
- Create and update the LocalDB database automatically in Development
- Run isolated integration tests without requiring SQL Server

## Technology

- ASP.NET Core 9
- Entity Framework Core 9
- SQL Server LocalDB
- HTML, CSS, and JavaScript
- Swagger / OpenAPI
- xUnit integration tests with EF Core InMemory

## Requirements

- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- SQL Server LocalDB (included with many Visual Studio installations)
- Visual Studio, Visual Studio Code, or another editor

## Run the application

Clone the repository and move into its directory:

```powershell
git clone https://github.com/olaElobeid/StorageApi.git
cd StorageApi
```

Restore dependencies and start the app:

```powershell
dotnet restore
dotnet run --project StorageApi
```

The Development environment applies the existing database migrations automatically. After the terminal says the application has started, open:

- Inventory interface: [http://localhost:5039](http://localhost:5039)
- Swagger documentation: [http://localhost:5039/swagger](http://localhost:5039/swagger)
- Products endpoint: [http://localhost:5039/api/Products](http://localhost:5039/api/Products)

Stop the application with `Ctrl+C`.

## Use the inventory interface

### Add a product

1. Select **Add product**.
2. Enter the product name, category, shelf, price, quantity, and an optional description.
3. Select **Save product**.

The overview totals and product table update automatically.

### Find a product

Use the search box to search by product name, category, shelf, or description. Use the category selector to narrow the table to one category.

### Edit or delete a product

- Select the pencil icon in a product row to edit it.
- Select the trash icon to delete it, then confirm the action.

## Test with Swagger

Open [http://localhost:5039/swagger](http://localhost:5039/swagger), expand an endpoint, and select **Try it out**.

Create a product with `POST /api/Products` using this example:

```json
{
  "name": "Storage box",
  "price": 149,
  "category": "Organization",
  "shelf": "A1",
  "count": 3,
  "description": "Large plastic storage box"
}
```

A successful create request returns `201 Created`. Use the returned `id` with the GET, PUT, and DELETE endpoints.

## Run automated tests

Run the complete test suite from the repository root:

```powershell
dotnet test StorageApi.sln
```

The integration tests verify full product CRUD behavior, missing-product responses, and mismatched update IDs using an isolated in-memory database.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/Products` | List all products |
| `GET` | `/api/Products/{id}` | Get one product |
| `POST` | `/api/Products` | Create a product |
| `PUT` | `/api/Products/{id}` | Update a product |
| `DELETE` | `/api/Products/{id}` | Delete a product |

## Troubleshooting

### The page is blank

Open `/` for the inventory interface or `/swagger` for API documentation, and restart the app after pulling or changing code.

### Swagger returns a database error

Stop and restart the app so Development startup can apply database migrations. Confirm SQL Server LocalDB is installed if the error continues.

### HTTPS redirection warning

The default HTTP profile remains usable. To launch the HTTPS profile instead, run:

```powershell
dotnet run --project StorageApi --launch-profile https
```
