namespace EventManagement.WebApi.Events.GetEvents;

/// <summary>An event in the list. It has no description, to keep the list small.</summary>
internal sealed record EventListItem(
	Guid Id,
	string Title,
	DateTimeOffset StartsAt,
	int MaxCapacity,
	int RegisteredCount);
