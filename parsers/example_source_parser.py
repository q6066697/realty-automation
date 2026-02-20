"""
Пример парсера — шаблон для Avito, ЦИАН и т.д.
Внимание: парсинг некоторых сайтов может нарушать их правила использования.
Используйте официальные API, где доступно (например, ЦИАН API для партнёров).
"""
from base_parser import BaseParser


class ExampleSourceParser(BaseParser):
    """
    Заглушка парсера.
    Замените логику на реальный парсинг ваших источников.
    """

    def parse_source(self):
        # Пример: в реальности здесь запросы к страницам Avito/ЦИАН
        # soup = BeautifulSoup(self.fetch(url), "lxml")
        # ...
        return [
            self.normalize_offer({
                "external_id": "example-1",
                "address": "ул. Примерная, 1",
                "price": 10_000_000,
                "area_sqm": 65,
                "rooms": 3,
                "type": "sale",
                "url": "https://example.com/1",
            }),
        ]


if __name__ == "__main__":
    parser = ExampleSourceParser(city="Москва")
    offers = parser.parse_source()
    print(f"Found {len(offers)} offers")
    for o in offers:
        print(o)
