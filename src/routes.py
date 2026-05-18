from src import app
from flask import render_template, make_response, request, jsonify
from src.utils import get_locale, get_next_lang, get_cached_content


@app.route('/')
@app.route('/index')
def index():
    page_lang = get_locale()
    next_lang = get_next_lang()
    content = get_cached_content(page_lang)
    
    return render_template('index.html', content=content, page_lang=page_lang, next_lang=next_lang)

@app.route('/change_language')
def change_language():
    lang = request.args.get('l')
    res = make_response(jsonify({"new": lang, "last": get_locale()}))
    res.set_cookie('lang', lang)
    return res