#!/usr/bin/env python3
"""Chuyển mẫu hợp đồng Word (.docx) → mẫu HTML có trường tự điền {{...}} dùng trong app.

    python3 tools/docx_to_template.py mau.docx web/mau-hd/ten-mau.html "Tên mẫu" "Mô tả"

- Giữ căn lề, đậm/nghiêng/gạch chân, cỡ chữ, bảng (kể cả ô gộp), ngắt trang.
- Tự thay các chỗ trống "……" thường gặp (Bên A, Bên B, ngày ký, số HĐ, thời hạn…) bằng trường {{...}}.
  Chỗ trống không nhận diện được (giờ mở cửa, thù lao…) giữ nguyên để Quản trị sửa trong app.
"""
import re, sys, html, json
import docx
from docx.oxml.ns import qn

DOT = r'[.…\s]'
# (mẫu cả đoạn, nội dung thay thế; None = xóa đoạn)
PARA_RULES = [
    (r'^Mẫu\s*[-:].*', None),                                   # dòng tiêu đề nội bộ "Mẫu- Hợp đồng ..."
    (r'^\(\s*(Điểm|Nhân viên).*\)\s*$', None),                  # chú thích nội bộ dưới tiêu đề
    (r'^BƯU ĐIỆN TỈNH THANH HÓA$', '{{DON_VI_CAP_TREN}}'),
    (r'^BƯU ĐIỆN( HUYỆN)?' + DOT + r'*$', '{{TEN_DON_VI}}'),
    (r'^Số\s*:' + DOT + r'*/HĐ-BĐ' + DOT + r'*$', 'Số: {{so_hd}}'),
    (r'^' + DOT + r'*,\s*ngày' + DOT + r'*tháng' + DOT + r'*năm' + DOT + r'*$', '<i>{{dia_danh}}, ngày {{ngay}} tháng {{thang}} năm {{nam}}</i>'),
    (r'^Hôm nay, ngày.*chúng tôi gồm:\s*$', 'Hôm nay, ngày {{ngay}} tháng {{thang}} năm {{nam}}, tại {{ten_don_vi}}, chúng tôi gồm:'),
    (r'^Hôm nay, ngày' + DOT + r'*tháng' + DOT + r'*năm' + DOT + r'*$', 'Hôm nay, ngày {{ngay}} tháng {{thang}} năm {{nam}}, tại {{ten_don_vi}}, chúng tôi gồm:'),
    (r'^' + DOT + r'*,\s*tại Bưu điện' + DOT + r'*chúng tôi gồm:\s*$', None),
    (r'^Bên A:\s*Bưu [Đđ]iện' + DOT + r'*$', '<b>Bên A: {{ten_don_vi}}</b>'),
    (r'^Đại diện là:.*$', 'Đại diện là: {{xung_ho_dai_dien}} <b>{{dai_dien}}</b>'),
    (r'^Chức vụ:' + DOT + r'*$', 'Chức vụ: {{chuc_vu_dai_dien}}'),
    (r'^Tài khoản số:.*Ngân hàng.*$', 'Tài khoản số: {{so_tk_don_vi}}  Ngân hàng: {{ngan_hang_don_vi}}'),
    (r'^Địa chỉ:' + DOT + r'*$', 'Địa chỉ: {{dia_chi_don_vi}}'),
    (r'^Điện thoại:.*Fax.*$', 'Điện thoại: {{dien_thoai_don_vi}};  Fax: {{fax_don_vi}}'),
    (r'^Bên B\s*:\s*Ông\s*\(Bà\).*$', '<b>Bên B: {{xung_ho}} {{HO_TEN}}</b>'),
    (r'^Sinh ngày:.*Tại:.*$', 'Sinh ngày: {{ngay_sinh}};  Tại: {{noi_sinh}}'),
    (r'^Địa chỉ thường trú\s*:.*$', 'Địa chỉ thường trú: {{dia_chi}}'),
    (r'^(CMND|CCCD|Số CCCD)\s*số?\s*:.*$', 'Số CCCD: {{cccd}};  Cấp ngày: {{ngay_cap}};  Nơi cấp: {{noi_cap}}'),
    (r'^ĐIỂM BĐ-VHX' + DOT + r'*$', 'ĐIỂM BĐ-VHX {{DIEM_BDVHX}}'),
]
# thay thế trong câu
INLINE_RULES = [
    (r'từ ngày' + DOT + r'*/' + DOT + r'*/\s*20' + DOT + r'*đến hết ngày' + DOT + r'*/' + DOT + r'*/\s*20[.…]*', 'từ ngày {{ngay_bd_hd}} đến hết ngày {{ngay_kt_hd}}'),
    (r'\(Kèm theo hợp đồng số:.*?\)', '(Kèm theo hợp đồng số: {{so_hd}} ngày {{ngay}} tháng {{thang}} năm {{nam}} của {{ten_don_vi}})'),
    (r'BĐ-VHX\s*((\.\s*){4,}|[…]{3,}[.…]*)', 'BĐ-VHX {{diem_bdvhx}} '),
    (r'thuộc Bưu điện xã[.…]{4,}', 'thuộc {{chi_nhanh}}'),
    (r'địa bàn\s*[.…]{4,}', 'địa bàn {{dia_ban}}'),
]
SIGN = [(r'\(Ký, ghi rõ họ tên\)', '{{HO_TEN}}'), (r'\(Ký, đóng dấu, ghi rõ họ tên\)', '{{DAI_DIEN}}')]


def run_html(r):
    t = r.text
    if not t: return ''
    s = html.escape(t)
    st = []
    if r.font.size and abs(r.font.size.pt - 13) > .4: st.append('font-size:%gpt' % r.font.size.pt)
    if st: s = '<span style="%s">%s</span>' % (';'.join(st), s)
    if r.underline: s = '<u>' + s + '</u>'
    if r.italic: s = '<i>' + s + '</i>'
    if r.bold: s = '<b>' + s + '</b>'
    return s


def has_page_break(p_el):
    return any(br.get(qn('w:type')) == 'page' for br in p_el.iter(qn('w:br'))) or p_el.find('.//' + qn('w:pageBreakBefore')) is not None


def para_html(p, in_table=False):
    text = p.text.strip()
    for pat, rep in PARA_RULES:
        if re.match(pat, text):
            if rep is None: return ''
            inner = rep
            break
    else:
        inner = ''.join(run_html(r) for r in p.runs)
        new = text
        for pat, rep in INLINE_RULES:
            new = re.sub(pat, rep, new)
        if new != text:  # đoạn có chỗ trống được thay → dựng lại thành 1 khối, giữ đậm nếu cả đoạn đậm
            runs = [r for r in p.runs if r.text.strip()]
            bold = runs and all(r.bold for r in runs)
            inner = ('<b>%s</b>' if bold else '%s') % html.escape(new).replace('{{', '{{').replace('}}', '}}')
    jc = p._p.find('.//' + qn('w:pPr') + '/' + qn('w:jc'))
    jv = jc.get(qn('w:val')) if jc is not None else None
    style = []
    a = {'center': 'center', 'right': 'right', 'end': 'right', 'both': 'justify', 'distribute': 'justify'}.get(jv)
    if a and a != 'left': style.append('text-align:' + a)
    pf = p.paragraph_format
    if pf.first_line_indent and pf.first_line_indent.cm > .2: style.append('text-indent:%.1fcm' % pf.first_line_indent.cm)
    if pf.left_indent and pf.left_indent.cm > .2 and not in_table: style.append('margin-left:%.1fcm' % pf.left_indent.cm)
    out = '<p%s>%s</p>' % (' style="%s"' % ';'.join(style) if style else '', inner or '&nbsp;')
    if has_page_break(p._p): out = '<div class="page-break"></div>' + out
    return out


def table_html(tbl_el, doc):
    rows = tbl_el.findall(qn('w:tr'))
    grid = [int(g.get(qn('w:w')) or 0) for g in tbl_el.iter(qn('w:gridCol'))]
    total = sum(grid) or 1
    ncols = len(grid)
    text = ''.join(t.text or '' for t in tbl_el.iter(qn('w:t')))
    plain = (ncols <= 3 and len(rows) <= 3) or 'CỘNG HÒA' in text or 'CỘNG HOÀ' in text
    out = ['<table class="%s"><colgroup>%s</colgroup>' % ('plain' if plain else 'grid', ''.join('<col style="width:%.1f%%">' % (g * 100 / total) for g in grid))]
    spans = {}  # cột → [ô bắt đầu, số dòng]
    cells_html = []
    for ri, tr in enumerate(rows):
        row = []
        ci = 0
        for tc in tr.findall(qn('w:tc')):
            pr = tc.find(qn('w:tcPr'))
            gs = vm = None
            if pr is not None:
                g = pr.find(qn('w:gridSpan')); gs = int(g.get(qn('w:val'))) if g is not None else 1
                v = pr.find(qn('w:vMerge')); vm = (v.get(qn('w:val')) or 'continue') if v is not None else None
            gs = gs or 1
            if vm == 'continue' and ci in spans:
                spans[ci][1] += 1
                ci += gs
                continue
            paras = [docx.text.paragraph.Paragraph(p, doc) for p in tc.findall(qn('w:p'))]
            inner = ''.join(para_html(p, True) for p in paras)
            for pat, name in SIGN:
                if re.search(pat, ''.join(p.text for p in paras)):
                    inner += '<p style="text-align:center">&nbsp;</p>' * 4 + '<p style="text-align:center"><b>%s</b></p>' % name
            cell = {'html': inner, 'colspan': gs, 'rowspan': 1}
            if ci in spans:  # vùng gộp dọc ở cột này kết thúc
                spans[ci][0]['rowspan'] = spans[ci][1]; del spans[ci]
            if vm == 'restart': spans[ci] = [cell, 1]
            row.append(cell)
            ci += gs
        cells_html.append(row)
    for ci, (cell, n) in spans.items(): cell['rowspan'] = n
    for row in cells_html:
        out.append('<tr>' + ''.join('<td%s%s>%s</td>' % (' colspan="%d"' % c['colspan'] if c['colspan'] > 1 else '', ' rowspan="%d"' % c['rowspan'] if c['rowspan'] > 1 else '', c['html']) for c in row) + '</tr>')
    out.append('</table>')
    return ''.join(out)


def convert(path):
    d = docx.Document(path)
    parts = []
    for el in d.element.body.iterchildren():
        tag = el.tag.split('}')[1]
        if tag == 'p':
            parts.append(para_html(docx.text.paragraph.Paragraph(el, d)))
        elif tag == 'tbl':
            parts.append(table_html(el, d))
    h = '\n'.join(x for x in parts if x)
    h = re.sub(r'(<p>&nbsp;</p>\s*){3,}', '<p>&nbsp;</p>\n', h)
    return h


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    name = sys.argv[3] if len(sys.argv) > 3 else ''
    desc = sys.argv[4] if len(sys.argv) > 4 else ''
    body = convert(src)
    with open(dst, 'w', encoding='utf-8') as f:
        f.write('<!-- ten: %s -->\n<!-- mo_ta: %s -->\n' % (name, desc) + body)
    left = len(re.findall(r'[…]{3,}|(\.\s?){6,}', re.sub('<[^>]+>', '', body)))
    print('%s → %s (%d KB, %d trường tự điền, còn %d chỗ trống để sửa tay)' % (src, dst, len(body.encode()) // 1024, len(re.findall(r'\{\{', body)), left))
