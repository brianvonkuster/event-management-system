namespace EventManagement.WebApi.Tests.Events;

/// <summary>The limits of each field, for both creating and updating an event.</summary>
internal static class EventFieldCases
{
	public static readonly string[] UnreadableBodies =
	[
		string.Empty,
		"null",
		"{ not json",
		"""{ "title": "Team offsite", "startsAt": "tomorrow", "maxCapacity": 25 }""",
	];

	public static IEnumerable<TestCaseData> Accepted()
	{
		yield return Case("longest title", TestData.EventBody(title: new string('a', 100)));
		yield return Case("longest title with spaces around it", TestData.EventBody(title: $" {new string('a', 100)} "));
		yield return Case("longest description", TestData.EventBody(description: new string('a', 2_000)));
		yield return Case("longest description with spaces around it", TestData.EventBody(description: $" {new string('a', 2_000)} "));
		yield return Case("no description", TestData.EventBody(description: null));
		yield return Case("smallest capacity", TestData.EventBody(maxCapacity: 1));
		yield return Case("largest capacity", TestData.EventBody(maxCapacity: 100_000));
	}

	public static IEnumerable<TestCaseData> Refused()
	{
		yield return Case("no title", TestData.EventBody(title: null), "title");
		yield return Case("blank title", TestData.EventBody(title: "  "), "title");
		yield return Case("title too long", TestData.EventBody(title: new string('a', 101)), "title");
		yield return Case("description too long", TestData.EventBody(description: new string('a', 2_001)), "description");
		yield return Case("capacity of zero", TestData.EventBody(maxCapacity: 0), "maxCapacity");
		yield return Case("capacity too large", TestData.EventBody(maxCapacity: 100_001), "maxCapacity");
		yield return Case("date that has passed", TestData.EventBody(startsAt: TestData.Now.AddSeconds(-1)), "startsAt");
		yield return Case("date that is now", TestData.EventBody(startsAt: TestData.Now), "startsAt");
	}

	private static TestCaseData Case(string name, params object[] arguments) =>
		new TestCaseData(arguments).SetArgDisplayNames(name);
}
