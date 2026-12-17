namespace EventManagement.WebApi.Tests.Events.GetEvents;

using System.Net.Http.Json;
using EventManagement.WebApi.Events.GetEvents;

internal sealed class GetEventsApiTests : ApiTestBase
{
	[Test]
	public async Task GetEvents_NoEvents_ReturnsEmptyList()
	{
		// Act
		var listItems = await this.Client.GetFromJsonAsync<EventListItem[]>("/api/events");

		// Assert
		listItems.Should().BeEmpty();
	}

	[Test]
	public async Task GetEvents_SeveralDates_ReturnsPastAndUpcomingEarliestFirst()
	{
		// Arrange
		var laterEvent = this.Store.AddEvent(startsAt: TestData.Now.AddDays(2));
		var pastEvent = this.Store.AddEvent(startsAt: TestData.Now.AddDays(-1));
		var nextEvent = this.Store.AddEvent(startsAt: TestData.Now.AddDays(1), maxCapacity: 5, registeredCount: 3);

		// Act
		var listItems = await this.Client.GetFromJsonAsync<EventListItem[]>("/api/events");

		// Assert
		listItems!.Select(listItem => listItem.Id).Should().Equal(pastEvent.Id, nextEvent.Id, laterEvent.Id);
		listItems![1].Should().Be(new EventListItem(nextEvent.Id, "Product launch", TestData.Now.AddDays(1), 5, 3));
	}

	[Test]
	public async Task GetEvents_SameDate_KeepsFixedOrder()
	{
		// Arrange
		for (var eventNumber = 0; eventNumber < 20; eventNumber++)
		{
			this.Store.AddEvent();
		}

		// Act
		var listItems = await this.Client.GetFromJsonAsync<EventListItem[]>("/api/events");

		// Assert
		listItems.Should().HaveCount(20).And.BeInAscendingOrder(listItem => listItem.Id);
	}
}
