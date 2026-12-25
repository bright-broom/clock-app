import AppIntents
import SwiftUI
import WidgetKit

struct ChooseCitiesIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "Choose cities"

    @Parameter(title: "City 1", default: .tokyo) var city1: City
    @Parameter(title: "City 2", default: .newYork) var city2: City
    @Parameter(title: "City 3", default: .london) var city3: City
    @Parameter(title: "City 4", default: .paris) var city4: City

    var cities: [City] { [city1, city2, city3, city4] }
}

struct ClockEntry: TimelineEntry {
    let date: Date
    let cities: [City]
}

struct ClockProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> ClockEntry {
        ClockEntry(date: .now, cities: ChooseCitiesIntent().cities)
    }

    func snapshot(for configuration: ChooseCitiesIntent, in context: Context) async -> ClockEntry {
        ClockEntry(date: .now, cities: configuration.cities)
    }

    // One entry per minute, on the minute, for two hours.
    func timeline(for configuration: ChooseCitiesIntent, in context: Context) async -> Timeline<ClockEntry> {
        let now = Date.now
        let minute = Date(timeIntervalSince1970: (now.timeIntervalSince1970 / 60).rounded(.down) * 60)
        let entries = (0..<120).map {
            ClockEntry(date: minute.addingTimeInterval(Double($0) * 60), cities: configuration.cities)
        }
        return Timeline(entries: entries, policy: .atEnd)
    }
}

private func time(_ date: Date, in city: City) -> String {
    var style = Date.FormatStyle.dateTime.hour().minute()
    style.timeZone = city.timeZone
    return date.formatted(style)
}

private func weekday(_ date: Date, in city: City) -> String {
    var style = Date.FormatStyle.dateTime.weekday(.abbreviated)
    style.timeZone = city.timeZone
    return date.formatted(style)
}

struct CityRow: View {
    let city: City
    let date: Date

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(city.name)
                .foregroundStyle(.secondary)
            Spacer(minLength: 8)
            Text(weekday(date, in: city))
                .font(.caption2)
                .foregroundStyle(.secondary)
            Text(time(date, in: city))
                .monospacedDigit()
        }
        .font(.subheadline)
        .lineLimit(1)
        .minimumScaleFactor(0.7)
    }
}

struct WorldClockView: View {
    @Environment(\.widgetFamily) private var family
    let entry: ClockEntry

    var body: some View {
        switch family {
        case .accessoryInline:
            Text("\(Text(entry.cities[0].name)) \(time(entry.date, in: entry.cities[0]))")
        case .accessoryRectangular:
            VStack(spacing: 2) {
                ForEach(0..<2, id: \.self) { index in
                    CityRow(city: entry.cities[index], date: entry.date)
                }
            }
        case .systemSmall:
            VStack(spacing: 6) {
                Text(entry.cities[0].name)
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                Text(time(entry.date, in: entry.cities[0]))
                    .font(.system(size: 44, weight: .light))
                    .monospacedDigit()
                Text(weekday(entry.date, in: entry.cities[0]))
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            .lineLimit(1)
            .minimumScaleFactor(0.5)
        default:
            VStack(spacing: 10) {
                ForEach(entry.cities.indices, id: \.self) { index in
                    CityRow(city: entry.cities[index], date: entry.date)
                }
            }
        }
    }
}

@main
struct WorldClockWidget: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(
            kind: "WorldClockWidget",
            intent: ChooseCitiesIntent.self,
            provider: ClockProvider()
        ) { entry in
            WorldClockView(entry: entry)
                .containerBackground(.black, for: .widget)
                .environment(\.colorScheme, .dark)
        }
        .configurationDisplayName("World Clock")
        .description("Shows the current time in the cities you choose.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryInline])
    }
}
