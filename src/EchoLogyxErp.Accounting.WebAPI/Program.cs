using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDataServices(builder.Configuration);
builder.Services.AddApplicationServices(builder.Configuration);
builder.Services.AddApiServices(builder.Configuration);
builder.Services.AddJwtAuthentication(builder.Configuration);

builder.Services.AddOpenApi();

builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "EchoLogyxErp Simplified Accounting API",
        Version = "v1",
        Description = "Accounting and Finance Management API",
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header using the Bearer scheme. Example: \"Bearer {token}\"",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
    });

    options.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = [],
    });
});

var app = builder.Build();

app.UseMiddleware<ExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// The built client is published to wwwroot and served from the same origin, so no CORS is needed.
// File names under /assets carry a content hash; index.html names them, so it must always be re-checked.
var clientFiles = new StaticFileOptions
{
    OnPrepareResponse = context => context.Context.Response.Headers.CacheControl =
        context.Context.Request.Path.StartsWithSegments("/assets")
            ? "public,max-age=31536000,immutable"
            : "no-cache",
};
app.UseDefaultFiles();
app.UseStaticFiles(clientFiles);

app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// An unknown API address is a 404, never the client's page.
app.MapFallback("api/{**path}", () => Results.NotFound());
// Every other address belongs to the client's router, for example a reload on /reports/trial-balance.
app.MapFallbackToFile("index.html", clientFiles);

app.Run();
