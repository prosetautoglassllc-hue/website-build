# Service area — ZIP coverage

The V3.x quote form's service area covers ~60 miles from Sanford, FL. The full ZIP map (52 entries) lives in `runner/qf3_append.php` near line ~1873 (search `QF3_ZIP_CITY`).

## Coverage summary

| Region | Cities | ZIPs |
|---|---|---|
| Sanford / immediate | Sanford, Lake Mary, Heathrow, Longwood, Altamonte Springs | 32771, 32772, 32773, 32746, 32750, 32779, 32752, 32714, 32701 |
| Orlando metro | Orlando | 32801, 32803–32812, 32814, 32817–32819, 32821, 32822, 32824–32829, 32831–32833, 32835–32837, 32839 |
| Apopka / Oviedo / Winter Park / Maitland | Apopka, Oviedo, Winter Park, Maitland | 32703, 32712, 32766, 32765, 32762, 32789, 32792, 32793, 32751 |
| Volusia West | Deltona, DeLand | 32725, 32738, 32720, 32724, 32763 (Orange City), 32764 (Osteen) |
| Winter Springs | Winter Springs | 32708 |
| Kissimmee / Osceola / St. Cloud | Kissimmee, St. Cloud | 34741, 34743–34747, 34758, 34759, 34769, 34771, 34772, 34773 |
| Daytona Beach / Volusia East | Daytona Beach, Port Orange, Edgewater, New Smyrna Beach | 32114, 32117–32119, 32124, 32127–32129, 32132, 32168, 32169 |
| North Brevard | Titusville, Mims | 32796, 32780, 32754 |
| The Villages / Sumter | Lady Lake, The Villages, Weirsdale | 32159, 32162, 32163, 32195, 32702 |
| Lake County | Mount Dora, Tavares, Eustis, Leesburg, Fruitland Park, Yalaha | 32757, 32776, 32778, 32788, 32726, 32727, 32735, 32736, 32748, 32787, 34748, 34731, 34788, 34797 |
| North Polk | Davenport, Haines City, ChampionsGate | 33837, 33844, 33896, 33897 |

## Out-of-area behavior

If a customer enters a ZIP not in the map, Step 3 shows an orange "ZIP not in standard service area — call to confirm" warn. **The customer can still submit** — the warn is informational, not a hard block.

This is intentional. Out-of-area customers occasionally call in and Proset can decide case-by-case whether to travel.

## Ocala / further north — intentionally NOT included

ZIPs in Ocala (34470+) and further north are intentionally excluded from the green-checkmark map. They're beyond the 60-mile radius for most service routes, and including them would create misleading customer expectations about same-day mobile service.

If the owner expands the service radius later, those ZIPs can be added by editing the `QF3_ZIP_CITY` map in `runner/qf3_append.php`.

## ZIP-to-city display

Each ZIP in the map is keyed to a city display name (e.g. `'34741' => 'Kissimmee'`). On 5-digit input, the form looks up the city and shows `✓ Kissimmee, FL — service area confirmed` as a green helper.

This city is also stored in `state.contact.city_detected` and surfaced through the Flatten layer to the master leads spreadsheet for downstream city-routing / SEO purposes.
