namespace EventManagement.WebApi.Tests;

using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;

/// <summary>"Try it out" starts from the examples, so they have to work as they are.</summary>
internal sealed class SwaggerExampleTests : ApiTestBase
{
	[Test]
	public async Task CreateEvent_SwaggerExample_Returns201()
	{
		// Arrange
		var example = await this.ReadExampleAsync("CreateEventRequest");

		// Act
		using var response = await this.Client.PostAsJsonAsync("/api/events", example);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.Created);
	}

	[Test]
	public async Task UpdateEvent_SwaggerExample_Returns200()
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;
		var example = await this.ReadExampleAsync("UpdateEventBody");

		// Act
		using var response = await this.Client.PutAsJsonAsync($"/api/events/{eventId}", example);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.OK);
	}

	[Test]
	public async Task RegisterAttendee_SwaggerExample_Returns201()
	{
		// Arrange
		var eventId = this.Store.AddEvent().Id;
		var example = await this.ReadExampleAsync("RegisterAttendeeBody");

		// Act
		using var response = await this.Client.PostAsJsonAsync($"/api/events/{eventId}/registrations", example);

		// Assert
		response.StatusCode.Should().Be(HttpStatusCode.Created);
	}

	private async Task<Dictionary<string, JsonNode?>> ReadExampleAsync(string schemaName)
	{
		var document = await this.Client.GetFromJsonAsync<JsonNode>("/swagger/v1/swagger.json");
		var fields = document!["components"]!["schemas"]![schemaName]!["properties"]!.AsObject();

		return fields.ToDictionary(field => field.Key, field => field.Value!["example"]);
	}
}
