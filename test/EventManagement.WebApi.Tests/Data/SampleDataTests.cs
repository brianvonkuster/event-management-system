namespace EventManagement.WebApi.Tests.Data;

using System.Net.Http.Json;
using EventManagement.WebApi.Data;
using EventManagement.WebApi.Events.CreateEvent;
using EventManagement.WebApi.Events.GetEvents;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Time.Testing;

internal sealed class SampleDataTests
{
	[Test]
	public void Load_EmptyStore_AddsAnEventInEveryState()
	{
		// Arrange
		var store = new EventStore();

		// Act
		SampleData.Load(store, new FakeTimeProvider(TestData.Now));

		// Assert
		var upcomingEvents = store.Events.Values.Where(sampleEvent => sampleEvent.StartsAt > TestData.Now).ToList();
		store.Events.Values.Should().Contain(sampleEvent => sampleEvent.StartsAt < TestData.Now);
		upcomingEvents.Select(FreePlaces).Should().Contain(0).And.Contain(1);
		upcomingEvents.Should().Contain(sampleEvent => sampleEvent.RegistrationsByEmail.Count == 0);
	}

	[Test]
	public void Load_EmptyStore_AddsOnlyEventsThatTheApiWouldAccept()
	{
		// Arrange
		var store = new EventStore();
		var dayBeforeAnyEvent = new FakeTimeProvider(TestData.Now.AddYears(-1));

		// Act
		SampleData.Load(store, new FakeTimeProvider(TestData.Now));

		// Assert
		var validator = new CreateEventRequestValidator(dayBeforeAnyEvent);
		store.Events.Values.Should().OnlyContain(sampleEvent => FreePlaces(sampleEvent) >= 0);
		store.Events.Values
			.Select(sampleEvent => validator.Validate(new CreateEventRequest(
				sampleEvent.Title,
				sampleEvent.Description,
				sampleEvent.StartsAt,
				sampleEvent.MaxCapacity)))
			.Should().OnlyContain(result => result.IsValid);
	}

	[TestCase("Development", true)]
	[TestCase("Production", false)]
	public async Task GetEvents_ApiJustStarted_HasSampleDataOnlyInDevelopment(string environment, bool expectSampleData)
	{
		// Arrange
		await using var app = new WebApplicationFactory<Program>();
		await using var appInEnvironment = app.WithWebHostBuilder(builder => builder.UseEnvironment(environment));
		using var client = appInEnvironment.CreateClient();

		// Act
		var listItems = await client.GetFromJsonAsync<EventListItem[]>("/api/events");

		// Assert
		listItems!.Length.Should().Be(expectSampleData ? 5 : 0);
	}

	private static int FreePlaces(Event sampleEvent) => sampleEvent.MaxCapacity - sampleEvent.RegistrationsByEmail.Count;
}
