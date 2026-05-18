from flask import request
from src import app
import json
import os
import copy

_content_cache = {}

def load_content():
    global _content_cache
    data_dir = "data"
    base_file = os.path.join(data_dir, "content.json")

    if not os.path.exists(base_file):
        app.logger.error(f"Base content file {base_file} not found.")
        return

    with open(base_file, encoding='utf-8') as f:
        base_content = json.load(f)

    _content_cache['base'] = base_content

    for lang in app.config.get('LANGUAGES', []):
        loc_file = os.path.join(data_dir, f"content.{lang}.json")
        if os.path.exists(loc_file):
            with open(loc_file, encoding='utf-8') as f:
                loc_content = json.load(f)
            # Use a copy of base content to merge
            full_content = copy.deepcopy(base_content)
            _content_cache[lang] = update_json(full_content, loc_content)
        else:
            _content_cache[lang] = base_content

def get_cached_content(lang=None):
    if not _content_cache:
        load_content()
    return _content_cache.get(lang or 'base', _content_cache.get('base'))

def get_locale():
    user_lang = request.cookies.get('lang')
    if user_lang in app.config['LANGUAGES']:
        return user_lang

    match = request.accept_languages.best_match(app.config['LANGUAGES'])
    if match:
        return match

    return app.config['LANGUAGES'][0] if app.config['LANGUAGES'] else 'en'

def get_next_lang():
    languages = app.config['LANGUAGES']
    next_index = languages.index(get_locale()) + 1
    print(next_index)
    if next_index < len(languages):
        return languages[next_index]
    else:
        return languages[0]
    


def update_json(original, update):
    if isinstance(original, dict) and isinstance(update, dict):
        for key, value in update.items():
            if key in original:
                if isinstance(value, (dict, list)) and isinstance(original[key], type(value)):
                    update_json(original[key], value)
                else:
                    original[key] = value
            else:
                original[key] = value
    elif isinstance(original, list) and isinstance(update, list):
        for i, item in enumerate(update):
            if i < len(original):
                if isinstance(item, (dict, list)) and isinstance(original[i], type(item)):
                    update_json(original[i], item)
                else:
                    original[i] = item
            else:
                original.append(item)
    return original
