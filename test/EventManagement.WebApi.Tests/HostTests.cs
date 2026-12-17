namespace EventManagement.WebApi.Tests;

using System.Net;
using Microsoft.AspNetCore.Mvc.Testing;

public class HostTests
{
	[TestCase("/health")]
	[TestCase("/swagger/v1/swagger.json")]
	public async Task Get_HostStarts_Returns200(string path)
	{
		// Arrange
		await using var factory = new WebApplicationFactory<Program>();
		using var client = factory.CreateClient();

		// Act
		using var response = await client.GetAsync(new Uri(path, UriKind.Relative));

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.OK);
	}

	[Test]
	public async Task Get_UnknownRoute_Returns404ProblemDetails()
	{
		// Arrange
		await using var factory = new WebApplicationFactory<Program>();
		using var client = factory.CreateClient();

		// Act
		using var response = await client.GetAsync(new Uri("/api/unknown", UriKind.Relative));

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.NotFound);
		(response.Content.Headers.ContentType?.MediaType).Should().Be("application/problem+json");
	}
}
