namespace EventManagement.WebApi.Events.CreateEvent;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Validation;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class CreateEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapPost("/", Handle)
			.WithSummary("Creates an event, which must be in the future.")
			.WithValidator<CreateEventRequest>();
	}

	private static Created<EventResponse> Handle(CreateEventRequest request, EventStore store)
	{
		var newEvent = new Event
		{
			Title = request.Title.Trim(),
			Description = request.Description?.Trim() ?? string.Empty,
			StartsAt = request.StartsAt.ToUniversalTime(),
			MaxCapacity = request.MaxCapacity,
		};

		store.Events.Add(newEvent.Id, newEvent);

		return TypedResults.Created($"/api/events/{newEvent.Id}", EventResponse.From(newEvent));
	}
}
