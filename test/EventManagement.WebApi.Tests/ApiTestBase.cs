namespace EventManagement.WebApi.Tests;

using System.Net.Http.Json;
using EventManagement.WebApi.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;

/// <summary>Gives each test its own running API with an empty store, and a clock that stands still.</summary>
internal abstract class ApiTestBase
{
	private ApiFactory factory = null!;

	protected HttpClient Client { get; private set; } = null!;

	protected EventStore Store => this.factory.Services.GetRequiredService<EventStore>();

	[SetUp]
	public void StartApi()
	{
		this.factory = new ApiFactory();
		this.Client = this.factory.CreateClient();
	}

	[TearDown]
	public async Task StopApi()
	{
		this.Client.Dispose();
		await this.factory.DisposeAsync();
	}

	protected static async Task<IDictionary<string, string[]>> ReadErrorsAsync(HttpResponseMessage response)
	{
		var problem = await response.Content.ReadFromJsonAsync<HttpValidationProblemDetails>();

		return problem!.Errors;
	}

	private sealed class ApiFactory : WebApplicationFactory<Program>
	{
		protected override void ConfigureWebHost(IWebHostBuilder builder)
		{
			builder.UseSetting("LoadSampleData", "false");
			builder.ConfigureTestServices(services =>
				services.AddSingleton<TimeProvider>(new FakeTimeProvider(TestData.Now)));
		}
	}
}
