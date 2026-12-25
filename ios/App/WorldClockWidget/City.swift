import AppIntents
import Foundation

// Same cities as src/lib/time/timeZones.ts.
enum City: String, AppEnum {
    case tokyo = "Asia/Tokyo"
    case newYork = "America/New_York"
    case london = "Europe/London"
    case paris = "Europe/Paris"
    case berlin = "Europe/Berlin"
    case saoPaulo = "America/Sao_Paulo"
    case madrid = "Europe/Madrid"
    case mumbai = "Asia/Kolkata"
    case sydney = "Australia/Sydney"
    case singapore = "Asia/Singapore"

    static var typeDisplayRepresentation: TypeDisplayRepresentation = "City"

    static var caseDisplayRepresentations: [City: DisplayRepresentation] = [
        .tokyo: "Tokyo",
        .newYork: "New York",
        .london: "London",
        .paris: "Paris",
        .berlin: "Berlin",
        .saoPaulo: "Sao Paulo",
        .madrid: "Madrid",
        .mumbai: "Mumbai",
        .sydney: "Sydney",
        .singapore: "Singapore",
    ]

    var name: LocalizedStringResource {
        switch self {
        case .tokyo: "Tokyo"
        case .newYork: "New York"
        case .london: "London"
        case .paris: "Paris"
        case .berlin: "Berlin"
        case .saoPaulo: "Sao Paulo"
        case .madrid: "Madrid"
        case .mumbai: "Mumbai"
        case .sydney: "Sydney"
        case .singapore: "Singapore"
        }
    }

    var timeZone: TimeZone {
        TimeZone(identifier: rawValue) ?? .current
    }
}
