# يولّد قسم b315 «روحٌ واحدة» في آخر css/lawha.css — الأيقونات صورٌ مضمَّنة فتُرمَّز هنا لا يدوياً
import sys, urllib.parse as U
def uri(svg): return 'url("data:image/svg+xml,' + U.quote(svg, safe='') + '")'
INBOX = '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'
def empty(bg, ink):
    return uri(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><rect width="56" height="56" rx="18" fill="{bg}"/>'
               f'<g transform="translate(16 16)" fill="none" stroke="{ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">{INBOX}</g></svg>')
css = open(sys.argv[1], encoding='utf-8').read()
css = css.replace('@EMPTY_L@', empty('#E1F3F2', '#23807D')).replace('@EMPTY_D@', empty('#12302F', '#72CFCB'))
open(sys.argv[2], 'w', encoding='utf-8').write(css)
