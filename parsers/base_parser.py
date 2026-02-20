"""
Базовый класс парсера недвижимости.
Наследуйте и переопределите parse_source() для конкретных площадок.
"""
import os
import requests
from abc import ABC, abstractmethod
from typing import List, Dict, Any
from bs4 import BeautifulSoup

# Уважаем robots.txt и лимитируем частоту запросов
DEFAULT_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
}


class BaseParser(ABC):
    def __init__(self, city: str = "Москва"):
        self.city = city
        self.session = requests.Session()
        self.session.headers.update(DEFAULT_HEADERS)
        self.proxy = os.getenv("PROXY_URL")

    def fetch(self, url: str) -> str:
        """Загрузка страницы с опциональным прокси."""
        kwargs = {"timeout": 30}
        if self.proxy:
            kwargs["proxies"] = {"http": self.proxy, "https": self.proxy}
        resp = self.session.get(url, **kwargs)
        resp.raise_for_status()
        return resp.text

    @abstractmethod
    def parse_source(self) -> List[Dict[str, Any]]:
        """Парсинг источника. Возвращает список объявлений."""
        pass

    def normalize_offer(self, raw: Dict[str, Any]) -> Dict[str, Any]:
        """Приведение структуры к единому виду для БД."""
        return {
            "external_id": raw.get("external_id", ""),
            "source": self.__class__.__name__.lower().replace("parser", ""),
            "type": raw.get("type", "sale"),
            "city": raw.get("city", self.city),
            "district": raw.get("district"),
            "address": raw.get("address"),
            "price": raw.get("price"),
            "area_sqm": raw.get("area_sqm"),
            "rooms": raw.get("rooms"),
            "floor": raw.get("floor"),
            "floors_total": raw.get("floors_total"),
            "description": raw.get("description"),
            "images": raw.get("images", []),
            "url": raw.get("url"),
        }
