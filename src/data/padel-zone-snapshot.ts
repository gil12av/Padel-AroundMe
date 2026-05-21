// Snapshot of public club information collected manually from
// https://padel-zone.co.il (the public "מגרשי פאדל בישראל" index).
//
// IMPORTANT — keep this file boring and obviously-static:
//   * No network access happens at import time.
//   * No automated scraping runs in production.
//   * This file is the only source of truth for the enrichment flow,
//     so a developer can review and edit it before triggering a dry-run.
//   * The Padel Zone listing only exposes name + textual address +
//     a deep link, so this snapshot is intentionally minimal.

export type PadelZoneSourceClub = {
  name: string;
  address: string;
  // The Padel Zone deep-link to the per-club page. Stored on matched
  // clubs as `bookingSourceUrl` so users can trace where info came from.
  sourceUrl: string;
};

// Snapshot date — bumped manually when the file is refreshed against
// the live page. Surface this to users / logs so they can tell at a
// glance how fresh the data is.
export const PADEL_ZONE_SNAPSHOT_AT = "2026-05-20";

export const PADEL_ZONE_CLUBS: PadelZoneSourceClub[] = [
  // מרכז
  { name: "TERO X WILSON פאדל קלאב", address: "שיטרית 2, תל אביב", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/tero-x-wilson-פאדל-קלאב/" },
  { name: "פאדליר, פארק לאומי רמת גן", address: "שער וינטר, רמת גן", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדליר-פארק-לאומי-רמת-גן/" },
  { name: "פאדל נט, ספורטן פתח תקווה", address: "גרינשפן 8, פתח תקווה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-פתח-תקווה-ספורטן/" },
  { name: "מועדון כפר המכביה, רמת-גן", address: "פרץ ברנשטיין 7, רמת גן", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מגרש-פאדל-מועדון-כפר-המכביה-רמת-גן/" },
  { name: "פאדל סנטר, ראשון לציון", address: "דוד רמז 96, ראשון לציון", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-סנטר-ראשון-לציון/" },
  { name: "פאדל ישראל, פתח תקווה", address: "המפלסים 21, פתח תקווה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-ישראל-פתח-תקווה/" },
  { name: "פארק המשפחות, ראשון לציון", address: "לוי אשכול 128, ראשון לציון", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פארק-המשפחות-ראשון-לציון/" },
  { name: "מרכז הספורט באוניברסיטת תל-אביב", address: "חיים לבנון 60, תל אביב-יפו", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכז-הספורט-באוניברסיטת-תל-אביב/" },
  { name: "טופ פאדל, סביון", address: "שיקמה 1, סביון", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/טופ-פאדל-סביון/" },
  { name: "מועדון הפאדל והטניס, קאנטרי נס ציונה", address: "פבל פרנקל 1, נס ציונה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מועדון-הפאדל-והטניס-קאנטרי-נס-ציונה/" },
  { name: "סטיל טניס, הרצליה", address: "רמת ים 100, הרצליה פיתוח", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/סטיל-טניס-הרצליה/" },
  { name: "פאדל ישראל מכבי, רחובות", address: "קושלביץ בנימין 9, רחובות", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-ספורטק-רחובות/" },
  { name: "A Padel, סביון", address: "קאנטרי קלאב סביון, סביון", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/אאיי-פאדל-סביון-מגרש/" },
  { name: "פאדל טיים קלאב, חולון", address: "הלוחמים 30, חולון", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/ווילסון-קלאב-פאדל-חולון/" },
  { name: "פאדל טיים קלאב, יבנה", address: "פארק המים יבנה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-טיים-קלאב-יבנה/" },
  { name: "פאדל טיים קלאב, גבעת שמואל", address: "הזיתים 92, גבעת שמואל (הולמס פלייס)", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-טיים-קלאב-גבעת-שמואל/" },
  { name: "פאדל טיים קלאב, רחובות", address: "אלי הורוביץ 29, רחובות", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/ווילסון-קלאב-פאדל-רחובות/" },
  { name: "פאדל טיים קלאב, תל אביב", address: "הרב קוסובסקי 69, תל אביב", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-טיים-וילסון-קלאב-תל-אביב/" },
  { name: "פאדל גיים טיים, רחובות", address: "מרכז הנופש והספורט, הפקולטה לחקלאות, רחובות", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-גיים-טיים-רחובות/" },

  // שרון
  { name: "פאדל סמאש פוינט, בני ציון", address: "חורשת האקליפטוס 17, בני ציון", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/padel-smash-point/" },
  { name: "טופ פאדל עיר ימים, נתניה", address: "שדרות בן גוריון 170, נתניה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/טופ-פאדל-עיר-ימים-נתניה/" },
  { name: "טופ פאדל פולג, נתניה", address: "שולמית 3, נתניה (החוף הירוק)", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/טופ-פאדל-פולג-נתניה/" },
  { name: "מרכז הטניס כוכב יאיר", address: "דרך המרכז 3, כוכב יאיר", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכז-הטניס-כוכב-יאיר/" },
  { name: "האוס פאדל, בית ברל", address: "בית ברל", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/האוס-פאדל-בית-ברל/" },
  { name: "קאנטרי קלאב, כפר סבא", address: "בן יהודה 73, כפר סבא", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/קאנטרי-קלאב-כפר-סבא/" },
  { name: "פארק יצחק ולד, כפר סבא", address: "יצחק ולד, פארק עירוני כפר סבא", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פארק-יצחק-ולד-כפר-סבא/" },
  { name: "פאדל טיים קלאב, רעננה", address: "הסדנא 15, רעננה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/וולסון-קלאב-פאדל-רעננה/" },
  { name: "מרכז הטניס בישראל, רמת השרון", address: "צומת הכפר הירוק, רמת השרון", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכז-הטניס-בישראל-רמת-השרון/" },

  // ירושלים והסביבה
  { name: "מועדון פאדל מרכז לרנר, ירושלים", address: "צ'רצ'יל 1, הר הצופים, ירושלים", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מועדון-פאדל-מרכז-לרנר-ירושלים/" },
  { name: "מרכז הטניס והחינוך ירושלים", address: "אלמליח 1, ירושלים", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכז-הטניס-בישראל-ירושלים/" },
  { name: "מועדון פאדל, ירושלים", address: "האומן 17, ירושלים", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מועדון-פאדל-ירושלים/" },
  { name: "מכבים פאדל קלאב, מודיעין", address: "דרך ישראל פלד 1, מודיעין", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מכבים-פאדל-קלאב-מודיעין/" },

  // צפון
  { name: "פאדלנט, נשר", address: "דרך בר יהודה 113, נשר", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדלנט-נשר/" },
  { name: "מרכז הטניס והחינוך חיפה", address: "צביה ויצחק 2, חיפה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכזי-הטניס-והחינוך-בישראל-חיפה/" },
  { name: "פאדל קלאב גינוסר", address: "מלון נוף גינוסר, קיבוץ גינוסר", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-קלאב-גינוסר/" },
  { name: "פאדל קיסריה, מרכז העסקים", address: "הטוחן 13, קיסריה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-קיסריה/" },
  { name: "פאדל ישראל, קיסריה", address: "רוטשילד 71, קיסריה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-ישראל-קיסריה/" },
  { name: "מרכז ספורט TERO, חדרה", address: "תמנע 4, חדרה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכז-ספורט-tero-חדרה-2/" },
  { name: "פאדל טיים, טבריה", address: "טבריה", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדל-טיים-טבריה/" },
  { name: "מרכז הטניס בישראל, מגדל העמק", address: "רמת יזרעאל 5, מגדל העמק", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכז-הטניס-בישראל-מגדל-העמק/" },

  // דרום
  { name: "פאדל קלאב, באר שבע", address: "חיל ההנדסה 1, באר שבע", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/באר-שבע-פאדל-קלאב/" },
  { name: "מרכז הטניס בישראל, באר שבע", address: "יהודה הלוי, באר שבע", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/מרכז-הטניס-בישראל-באר-שבע/" },
  { name: "Padelz Club, באר שבע", address: "דרך אילן רמון 36, באר שבע", sourceUrl: "https://padel-zone.co.il/padelz-club-באר-שבע/" },
  { name: "האקדמיה לטניס ופאדל, אילת", address: "סמטת טורקיז, אילת", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/האקדמיה-לטניס-אילת/" },
  { name: "טוטאל פאדל, שדרות", address: "ארזים 13, שדרות", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/טוטאל-פאדל-שדרות/" },
  { name: "פאדליה, אשדוד", address: "ים 7, פארק אשדוד", sourceUrl: "https://padel-zone.co.il/מגרשי-פאדל-בישראל/פאדליה-אשדוד/" },
];
