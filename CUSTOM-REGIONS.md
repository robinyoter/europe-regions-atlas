# Укрупнённые регионы

Обновление 3 октября 2026: добавлено объединение Албании, Андорры, Лихтенштейна и Сан-Марино в отдельные национальные регионы. Болгария использует выбранное пользователем приближение с объединением целых областей. Всего на карте 456 регион и 46 стран.

Обновление 4 декабря 2026: 27 единиц Украины (24 области, АР Крым, Киев и Севастополь) объединены в 13 исторических регионов. Всего на карте 442 региона и 46 стран.

Обновление 4 декабря 2026: 13 регионов Франции заменены 27 историческими регионами из целых департаментов. Всего на карте 456 регионов и 46 стран.

Обновление 4 декабря 2026: в Германии Баден-Вюртемберг разделён на Baden и Württemberg, Бавария — на Franconia, Bavaria и Swabia, Северный Рейн-Вестфалия — на Rhineland и Westphalia. Всего на карте 460 регионов и 46 стран.

Обновление 5 декабря 2026: Шотландия разделена на пять исторических областей — Pictland, Alba, Strathclyde, Lothian и Galloway; 21 лен Швеции объединён в пять регионов — Norrland, Svealand, Götaland, Skåne и Gotland. Всего на карте 448 регионов и 46 стран.

Обновление 5 декабря 2026: в Дании Борнхольм выделен из Hovedstaden в отдельный регион. Всего на карте 449 регионов и 46 стран.

Обновление 5 декабря 2026: во Франции Flanders (Нор) и Artois (Па-де-Кале) объединены в регион Nord — в границах бывшего региона Нор — Па-де-Кале. Во Франции 26 исторических регионов, всего на карте 448 регионов и 46 стран.

| Страна | Деление |
| --- | --- |
| Румыния | Sătmar și Maramureș, Bucovina, Moldova, Crișana, Transilvania, Banat, Oltenia, Muntenia, Dobrogea |
| Венгрия | Budapest, Pest, Central Transdanubia, Western Transdanubia, Southern Transdanubia, Northern Hungary, Northern Great Plain, Southern Great Plain |
| Сербия вне Косово | Vojvodina, Belgrade, Šumadija and Western Serbia, Southern and Eastern Serbia |
| Чехия | Bohemia, Moravia, Czech Silesia |
| Болгария | North Bulgaria, Dobrudja, Balkan, Shopluk, Northern Thrace, Rhodope Mountains, Pirin Macedonia, Black Sea Coast and Strandzha |
| Кипр | Республика Кипр, Северный Кипр |
| Мальта | Одна страна, включая Гозо и Комино |
| Португалия | Norte, Centro, Lisboa, Alentejo, Algarve, Açores, Madeira |
| Хорватия | Istria, Kvarner, Dalmatia, Slavonia, Continental Croatia |
| Франция | Nord, Picardy, Normandy, Brittany, Île-de-France, Frankia, Champagne, Lorraine, Alsace, Burgundy, Franche-Comté, Anjou, Vendée, Poitou, Charentes, Limousin, Guyenne, Béarn and Basque Country, Occitania, Roussillon, Auvergne, Rhône-Alps, Savoy, Provence, County of Nice, Corsica |
| Германия | Baden, Württemberg, Franconia, Bavaria, Swabia, Rhineland, Westphalia; остальные 13 земель без изменений |
| Великобритания (Шотландия) | Pictland, Alba, Strathclyde, Lothian, Galloway; Англия, Уэльс и Северная Ирландия без изменений |
| Швеция | Norrland, Svealand, Götaland, Skåne, Gotland |
| Дания | Hovedstaden и Bornholm; остальные четыре региона без изменений |
| Украина | Galicia, Volhynia, Podolia, Bukovina, Zakarpattia, Siveria, Sloboda Ukraine, Dnieper Ukraine, Kyiv, Donbas, Zaporizhzhia, Chornomorya, Crimea |

Косово сохраняет единственный самостоятельный полигон `XKX-WHOLE`. После последнего изменения геометрия и записи населения остальных 447 регионов проверены побайтно и сохранены.

## Границы

Венгрия и Сербия: объединение исходных полигонов GISCO NUTS 3 в NUTS 2. Классификации: [KSH](https://www.ksh.hu/regionalatlas_regions), [Statistical Office of the Republic of Serbia](https://www.stat.gov.rs/en-us/oblasti/nacionalni-racuni/regionalni-podaci/). Геометрия: [Eurostat GISCO NUTS 2024](https://gisco-services.ec.europa.eu/distribution/v2/nuts/).

Румыния: исторические уезды 1929–1938 годов с опорным годом 1930, [RoHGIS, Andrei Nacu и Cezar Buterez](https://rohgis.ro/judete_plasi_1930/), CC BY 4.0. Современные уезды не используются как исторические границы: Suceava разделена между Bucovina и Moldova, Sătmar и Maramureș объединены, Бухарест находится в Muntenia. Сохраняется только территория в современном контуре Румынии. Точность исторической оцифровки зависит от исходной карты; возможны отличия от границ 1938 года на предоставленном скриншоте.

Чехия: [Hranice Čech, Moravy a Slezska](https://hranice.moravy.eu/ke-stazeni.html), Moravská národní obec и Společnost pro Moravu a Slezsko. Использованы исторические контуры, а не целые современные kraje. В опубликованном KML большой внешний контур Силезии записан после двух малых колец; при переводе в GeoJSON порядок исправлен по площади, затем проверены Opava, Jeseník, Poruba и обе стороны реки Ostravice. Источник включает Butovice и Nové Vrbno в Моравию. Сайт предлагает данные к скачиванию, но не указывает явную лицензию распространения; авторство и ссылка сохранены в метаданных.

Национальные контуры обеих стран сохранены из существующей карты. Исторические полигоны наложены на них топологическим мозаичным разбиением; неохваченные полосы на внешней границе отнесены к ближайшему историческому контуру. Согласовано около 67 км² вдоль границы Румынии и 22 км² вдоль границы Чехии; разница общей площади после обработки меньше 0,02 км². Внутренние границы определяет исторический источник. Соседние страны и береговая линия Крыма не изменены.

## Болгария

Это приближение географических районов с пользовательской карты по целым областям; оно не выдаётся за официальную туристическую или статистическую классификацию.

| Регион | Области |
| --- | --- |
| North Bulgaria | Vidin, Montana, Vratsa, Pleven, Lovech, Veliko Tarnovo, Ruse |
| Dobrudja | Razgrad, Silistra, Dobrich, Shumen, Targovishte |
| Balkan | Gabrovo, Sliven |
| Shopluk | Sofia City, Sofia, Pernik, Kyustendil |
| Northern Thrace | Plovdiv, Haskovo, Pazardzhik, Yambol, Stara Zagora |
| Rhodope Mountains | Smolyan, Kardzhali |
| Pirin Macedonia | Blagoevgrad |
| Black Sea Coast and Strandzha | Varna, Burgas |

Strandzha и побережье объединены, поскольку оба пересекают Бургасскую область. Отделение их друг от друга потребовало бы более мелких единиц вместо выбранного объединения целых областей.

## Кипр, Мальта, Португалия и Хорватия

Кипр: два картографических региона по фактическому разделению острова из [Natural Earth 1:10m Admin 0](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/). Север включает анклав Kokkina/Erenköy. Буферная зона ООН и британские базы объединены с южной областью для ровно двух выбираемых регионов; такая группировка не определяет их суверенитет. Линия разделения обобщена в масштабе исходника 1:10 млн. Существующая береговая линия острова сохранена; согласовано около 86 км² небольших расхождений контура источников. Население юга — CYSTAT за 2024, с отметкой об ограничении охвата; севера — официальная проекция за 2024, а не старое население одного округа Girne.

Мальта: шесть исходных регионов RIU 2023 объединены в один контур; Гозо, Комино и малые острова сохранены. Население всех местных советов суммировано без повторного учёта.

Португалия повторяет предоставленную карту с группировкой округов. Она отличается и от старых семи, и от современных девяти статистических регионов NUTS 2:

| Регион | Округа и муниципалитеты |
| --- | --- |
| Norte | Braga, Bragança, Porto, Viana do Castelo, Vila Real |
| Centro | Aveiro, Castelo Branco, Coimbra, Guarda, Leiria, Viseu |
| Lisboa | Lisboa; Alcochete, Almada, Barreiro, Moita, Montijo, Palmela, Seixal, Sesimbra, Setúbal |
| Alentejo | Beja, Évora, Portalegre, Santarém; Alcácer do Sal, Grândola, Santiago do Cacém, Sines |
| Algarve | Faro |
| Açores | Все Азорские острова |
| Madeira | Архипелаг Мадейра |

Внутренняя граница Setúbal взята из GISCO NUTS 2024: Península de Setúbal (PT1B0) и Alentejo Litoral (PT1C1), обрезанных исходным округом. Национальный контур остаётся прежним. Согласование геометрии этих источников у краёв округа затронуло около 78 км², без распределения населения по площади: статистика INE сложена по точным кодам девяти и четырёх муниципалитетов.

Хорватия: жупании исходного слоя geoBoundaries 2017 объединены по пятицветной карте пользователя:

| Регион | Жупании (ISO) |
| --- | --- |
| Istria | HR-18 |
| Kvarner | HR-08, HR-09 |
| Dalmatia | HR-13, HR-15, HR-17, HR-19 |
| Slavonia | HR-10, HR-11, HR-12, HR-14, HR-16 |
| Continental Croatia | HR-01, HR-02, HR-03, HR-04, HR-05, HR-06, HR-07, HR-20, HR-21 |

Внутренние границы убраны, берег и острова сохранены. Ни одна жупания не пропущена и не включена дважды.

## Население и воспроизводимость

Венгрия, Сербия и Болгария: сумма официальных чисел NUTS 3 на 1 января 2025 года. Чехия: [общины ČSÚ на 1 января 2025](https://csu.gov.cz/produkty/population-of-municipalities-t4l3n8d2iw), плюс веса для разделения Остра́вы из [реестра городских районов](https://www.ostrava.cz/cs/urad/hledam-informace/aktualni-informace/pocet-obyvatel-ve-spravnim-obvodu-statutarniho-mesta-ostravy/copy8_of_Obvody.pdf). Румыния: [окончательная перепись INS 2021, таблица 1.03.2](https://www.recensamantromania.ro/rezultate-rpl-2021/rezultate-definitive/). Общинная геометрия: [GISCO LAU 2024](https://gisco-services.ec.europa.eu/distribution/v2/lau/lau-2024-files.html).

Для 12 исторических регионов население является приближённой группировкой общинных данных, не отдельной официальной статистикой исторических земель. Общины отнесены по центру территории; Остра́ва разделена по населению районов, а не по площади. Год, оценочный характер и подробная методика показаны в интерфейсе. Национальные суммы проверены: Чехия 10 909 500, Румыния 19 053 815.

Файлы `data/region-layouts/layouts.json`, `historical-masks.geojson`, `population.json` и `population-inputs.json` сохраняют состав групп, маски, рассчитанные суммы и входные записи; `additional-population-inputs.json` содержит зафиксированные статистические единицы четырёх стран, изменённых 3 октября. `scripts/custom-regions.mjs` включён в полную команду `npm run data:prepare`. Повторный запуск на уже укрупнённых данных ничего не меняет. После изменения состава групп нужно пересобрать исходные административные границы и пересчитать население: готовые суммы являются зафиксированным снимком, а не динамической статистикой.

## Исландия

По запросу пользователя 61 муниципальный полигон IS 50V объединён в `ISL-WHOLE`. Основной остров и малые острова образуют один кликабельный регион; внутренние границы удалены. Площадь исходных полигонов и объединённого контура совпадает. Население — 389444 на 1 января 2025 года. Правило объединения и агрегат населения закреплены в `data/region-layouts/`, поэтому повторная подготовка данных сохраняет это деление.


## Албания, Андорра, Лихтенштейн и Сан-Марино

Исходные 12, 7, 11 и 9 административных единиц соответственно объединены операцией dissolve. Внешние границы и острова берутся из существующей подробной геометрии. Идентификаторы результата: `ALB-WHOLE`, `AND-WHOLE`, `LIE-WHOLE`, `SMR-WHOLE`. Ватикан и Монако уже представлены одной единицей каждый. Население агрегировано по одинаковой дате; все остальные региональные геометрии и показатели сохранены.

## Украина

Деление выбрано пользователем: исторические регионы собраны из целых областей. Полигоны областей из исходного слоя объединены без изменения внешних границ; английские названия показаны на карте и в карточках.

| Регион | Области |
| --- | --- |
| Galicia | Львовская, Ивано-Франковская, Тернопольская |
| Volhynia | Волынская, Ровенская, Житомирская |
| Podolia | Винницкая, Хмельницкая |
| Bukovina | Черновицкая |
| Zakarpattia | Закарпатская |
| Siveria | Черниговская, Сумская |
| Sloboda Ukraine | Харьковская |
| Dnieper Ukraine | Киевская, Черкасская, Полтавская |
| Kyiv | город Киев |
| Donbas | Донецкая, Луганская |
| Zaporizhzhia | Запорожская, Днепропетровская, Кировоградская |
| Chornomorya | Одесская, Николаевская, Херсонская |
| Crimea | Автономная Республика Крым, Севастополь |

Киев в запросе не был назван, поэтому остаётся отдельным городом со специальным статусом, а не частью Dnieper Ukraine. Севастополь включён в Crimea. Население — суммы входящих единиц (см. [POPULATION.md](POPULATION.md)). Название Galicia совпадает с названием испанского региона; идентификаторы у них разные: `UKR-GALICIA` и `ESP-25490228B94236519555378`.

## Франция

Деление выбрано пользователем и затем укрупнено по его просьбе: Орлеане, Турень и Берри объединены в Frankia; Мэн, Анжу и Нантская область — в Anjou; Лангедок, Гасконь и Верхняя Гиень — в Occitania; Лионне, Бресс, Дофине и Виваре — в Rhône-Alps; Бурбонне присоединено к Auvergne; Французская Фландрия и Артуа объединены в Nord. Каждый исторический регион собран из целых департаментов (NUTS 3) и полностью лежит внутри одного нынешнего региона. Поэтому статистику по департаментам можно складывать и в исторические, и в нынешние регионы без пересчёта. Bretagne, Normandie, Île-de-France и Corse близки к одноимённым историческим провинциям; их контуры не изменены, обновлены только английские названия. Frankia совпадает с Centre-Val de Loire, поэтому её контур тоже прежний.

Внешние границы нынешних регионов сохранены из прежнего слоя (IGN Admin Express через geoBoundaries). Внутри региона границы между историческими частями проведены по департаментам Eurostat GISCO NUTS 2024 (1:1 000 000). Расхождения двух источников у границ региона (от 32 до 116 км² на регион) отнесены к ближайшей части, площадь каждого нынешнего региона сохранена.

| Нынешний регион | Исторический регион | Департаменты |
| --- | --- | --- |
| Hauts-de-France | Nord | Nord, Pas-de-Calais |
| Hauts-de-France | Picardy | Aisne, Oise, Somme |
| Normandie | Normandy | Calvados, Manche, Orne, Eure, Seine-Maritime |
| Bretagne | Brittany | Côtes-d’Armor, Finistère, Ille-et-Vilaine, Morbihan |
| Île-de-France | Île-de-France | Paris, Seine-et-Marne, Yvelines, Essonne, Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne, Val-d’Oise |
| Centre-Val de Loire | Frankia | Cher, Eure-et-Loir, Indre, Indre-et-Loire, Loir-et-Cher, Loiret |
| Grand Est | Champagne | Ardennes, Aube, Marne, Haute-Marne |
| Grand Est | Lorraine | Meurthe-et-Moselle, Meuse, Moselle, Vosges |
| Grand Est | Alsace | Bas-Rhin, Haut-Rhin |
| Bourgogne-Franche-Comté | Burgundy | Côte-d’Or, Nièvre, Saône-et-Loire, Yonne |
| Bourgogne-Franche-Comté | Franche-Comté | Doubs, Jura, Haute-Saône, Territoire de Belfort |
| Pays de la Loire | Anjou | Loire-Atlantique, Maine-et-Loire, Mayenne, Sarthe |
| Pays de la Loire | Vendée | Vendée |
| Nouvelle-Aquitaine | Poitou | Deux-Sèvres, Vienne |
| Nouvelle-Aquitaine | Charentes | Charente, Charente-Maritime |
| Nouvelle-Aquitaine | Limousin | Corrèze, Creuse, Haute-Vienne |
| Nouvelle-Aquitaine | Guyenne | Dordogne, Gironde, Landes, Lot-et-Garonne |
| Nouvelle-Aquitaine | Béarn and Basque Country | Pyrénées-Atlantiques |
| Occitanie | Occitania | Ariège, Aude, Aveyron, Gard, Haute-Garonne, Gers, Hérault, Lot, Lozère, Hautes-Pyrénées, Tarn, Tarn-et-Garonne |
| Occitanie | Roussillon | Pyrénées-Orientales |
| Auvergne-Rhône-Alpes | Auvergne | Allier, Cantal, Haute-Loire, Puy-de-Dôme |
| Auvergne-Rhône-Alpes | Rhône-Alps | Ain, Ardèche, Drôme, Isère, Loire, Rhône |
| Auvergne-Rhône-Alpes | Savoy | Savoie, Haute-Savoie |
| Provence-Alpes-Côte d'Azur | Provence | Alpes-de-Haute-Provence, Hautes-Alpes, Bouches-du-Rhône, Var, Vaucluse |
| Provence-Alpes-Côte d'Azur | County of Nice | Alpes-Maritimes |
| Corse | Corsica | Corse-du-Sud, Haute-Corse |

Исторические провинции не совпадают с департаментами точно, а часть провинций разделена границами нынешних регионов. Поэтому:

- Атлантическая Луара (исторически Бретань) не присоединена к Brittany: она в Pays de la Loire. Вместе с Мэном она вошла в Anjou. Вандея, бывший Нижний Пуату, показана отдельно.
- Верхние Альпы исторически относились к Дофине, но находятся в Provence-Alpes-Côte d'Azur и включены в Provence.
- Ланды исторически гасконские, но находятся в Nouvelle-Aquitaine и вместе с Перигором, Бордле и Ажене входят в Guyenne. Гасконская часть Occitanie (Жер и Верхние Пиренеи — Арманьяк и Бигорр) вошла в Occitania.
- Occitania объединяет Лангедок, Гасконь и Верхнюю Гиень (Кверси и Руэрг) — весь регион Occitanie, кроме Восточных Пиренеев (Roussillon).
- Frankia — Орлеане, Турень и Берри, ядро королевского домена Капетингов. Rhône-Alps — Лионне, Бресс, Дофине и Виваре. Auvergne включает Бурбонне (Алье).
- Приморские Альпы к западу от Вара исторически были частью Прованса; департамент целиком показан как County of Nice.
- Йонна и Ньевр включены в Burgundy, Арьеж (графство Фуа) — в Occitania, Верхняя Луара (Веле) — в Auvergne.

## Германия

Деление выбрано пользователем. 13 земель сохраняют прежние контуры и названия. Внешние границы трёх разделённых земель сохранены из прежнего слоя (BKG через geoBoundaries), внутренние проведены отдельно для каждой земли.

| Земля | Регион | Состав |
| --- | --- | --- |
| Baden-Württemberg | Baden | 439 общин к западу от старой границы Бадена и Вюртемберга |
| Baden-Württemberg | Württemberg | 664 общины Вюртемберга и прусского Гогенцоллерна |
| Bayern | Franconia | округа Верхняя, Средняя и Нижняя Франкония |
| Bayern | Bavaria | округа Верхняя Бавария, Нижняя Бавария и Верхний Пфальц |
| Bayern | Swabia | округ Швабия |
| Nordrhein-Westfalen | Rhineland | округа Дюссельдорф и Кёльн |
| Nordrhein-Westfalen | Westphalia | округа Мюнстер, Детмольд и Арнсберг (Вестфалия и Липпе) |

- Бавария и Северный Рейн-Вестфалия разделены по административным округам (Regierungsbezirke, NUTS 2 Eurostat GISCO 2024). Граница Rhineland и Westphalia совпадает с границей ландшафтных союзов LVR и LWL.
- Граница Бадена и Вюртемберга — историческая, до 1945 года. Её взяли с карты, присланной пользователем: карта привязана к контуру земли (полиномиальная привязка второго порядка), и каждая из 1103 общин Eurostat GISCO LAU 2024 отнесена к той стороне, цвет которой преобладает под ней. Гогенцоллерн и бывший гессенский эксклав Бад-Вимпфен отнесены к Württemberg. Общины, которые разрезала старая граница, целиком относятся к одной стороне; для трёх спорных случаев решение принято по истории: Тутлинген — Württemberg, Имменштад и Кюрнбах — Baden. Список общин каждого региона хранится в `data/region-layouts/layouts.json`.
- Площади: Baden — 14 994 км² (исторически около 15 070), Württemberg с Гогенцоллерном — 20 649 км² (около 20 650).

## Шотландия

Деление придумано по карте, присланной пользователем: пять исторических областей вместо одного полигона Шотландии. Национальный контур (Ordnance Survey Boundary-Line) сохранён; внутренние границы проведены по целым единицам [Eurostat GISCO NUTS 3 2021](https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_01M_2021_4326_LEVL_3.geojson) (© EuroGeographics). Остальные 50 регионов Великобритании, их идентификаторы и записи населения не изменились: в `layouts.json` раскладка помечена `partial: true`, и `scripts/custom-regions.mjs` заменяет только полигон-родитель `GB-SCT`.

| Область | Смысл названия | Состав (NUTS 3 2021) |
| --- | --- | --- |
| Pictland | Земли пиктов к северу от Форта | Абердин и Абердиншир, Морей, Хайленд, Аргайл-энд-Бьют, Оркнейские и Шетландские острова, Внешние Гебриды (UKM50, UKM61–UKM66) |
| Alba | Гэльское королевство Альба, ядро Шотландии со Скуном | Ангус и Данди, Файф и Клакманнаншир, Перт-энд-Кинросс и Стерлинг, Фалкерк (UKM71, UKM72, UKM76, UKM77) |
| Strathclyde | Бриттское королевство Стратклайд (Алт-Клут) | Глазго, Ланаркшир, Ренфрушир и Инверклайд, Данбартоншир, Эршир (UKM81–UKM84, UKM93–UKM95) |
| Lothian | Лотиан, бывшая северная часть Нортумбрии | Эдинбург, Восточный, Западный и Мидлотиан, Шотландские Границы (UKM73, UKM75, UKM78, UKM91) |
| Galloway | Галлоуэй | Дамфрис-энд-Галлоуэй (UKM92) |

- Единица UKM63 включает Арран и Камбрей, поэтому эти острова, как и Аргайл, входят в Pictland.
- Площади: Pictland — 47 431 км², Alba — 11 629, Strathclyde — 6678, Lothian — 6445, Galloway — 6450 км².
- Northumbria с карты пользователя лежит в Англии; английские графства не изменены.

## Швеция

Деление выбрано пользователем: 21 лен объединён целиком (геометрия geoBoundaries, Erik Frohne), названия латиницей.

| Регион | Лены |
| --- | --- |
| Norrland | Norrbotten, Västerbotten, Västernorrland, Jämtland |
| Svealand | Gävleborg, Uppsala, Stockholm, Västmanland, Dalarna, Södermanland |
| Götaland | Jönköping, Västra Götaland, Östergötland, Örebro, Värmland, Halland, Kronoberg, Kalmar, Blekinge |
| Skåne | Skåne |
| Gotland | Gotland |

- В запросе третья группа названа «Gotland»; это опечатка — регион назван Götaland, а Gotland остаётся отдельным островом.
- Blekinge в запросе не упомянут и отнесён к Götaland, к которому он относится исторически.
- Состав следует запросу, а не традиционным границам: исторически Gävleborg относится к Норрланду, а Värmland и Örebro (Нерке) — к Свеаланду.

## Дания

Борнхольм — региональная коммуна в составе Hovedstaden, но исторически и культурно особая область, поэтому выделен в отдельный регион по просьбе пользователя. Граница проведена по [Eurostat GISCO NUTS 2024](https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_01M_2024_4326_LEVL_3.geojson): Bornholm — NUTS 3 DK014, Hovedstaden — DK011 (Копенгаген), DK012 (окрестности Копенгагена) и DK013 (Северная Зеландия). Раскладка помечена `partial: true`, поэтому заменён только полигон `DK-84`; Nordjylland, Midtjylland, Syddanmark и Sjælland сохраняют идентификаторы и записи.

- Bornholm включает Эртхольмене (Кристиансё) — 587 км².
- Hovedstaden получил новый идентификатор `DNK-HOVEDSTADEN`, Bornholm — `DNK-BORNHOLM`.

