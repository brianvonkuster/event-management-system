namespace EventManagement.WebApi.Events.UpdateEvent;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Validation;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class UpdateEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapPut("/{eventId:guid}", Handle)
			.WithSummary("Replaces an event's details.")
			.WithDescription("A changed date must be in the future, and the capacity can't be below the number registered.")
			.WithValidator<UpdateEventRequest>();
	}

	private static Results<Ok<EventResponse>, NotFound> Handle([AsParameters] UpdateEventRequest request, EventStore store)
	{
		if (!store.Events.TryGetValue(request.EventId, out var storedEvent))
		{
			return TypedResults.NotFound();
		}

		storedEvent.Title = request.Body.Title.Trim();
		storedEvent.Description = request.Body.Description?.Trim() ?? string.Empty;
		storedEvent.StartsAt = request.Body.StartsAt.ToUniversalTime();
		storedEvent.MaxCapacity = request.Body.MaxCapacity;

		return TypedResults.Ok(EventResponse.From(storedEvent));
	}
}
