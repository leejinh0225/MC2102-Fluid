"""Regression checks for source-bound Chapter 2 masking and legacy Chapter 1."""
import hashlib
import json
import logging
import unittest
from pathlib import Path
from pypdf import PdfReader, PdfWriter
from pypdf.generic import ContentStream
from remove_trailing_pdf_masks import strip_page_masks

ROOT = Path(__file__).resolve().parents[1]
logging.getLogger('pypdf').setLevel(logging.ERROR)


class MaskTests(unittest.TestCase):
    def test_chapter8_changes_only_28_reviewed_masks(self):
        self.check_reviewed_masks('lecture14', 33, 56)

    def test_chapter7_part1_changes_only_33_reviewed_masks(self):
        self.check_reviewed_masks('lecture11', 29, 66)

    def test_chapter7_part2_changes_only_12_reviewed_masks(self):
        self.check_reviewed_masks('lecture12', 19, 24)

    def check_reviewed_masks(self, slug, page_count, changed_operators):
        source = ROOT / f'lecture_notes/{slug}_original.pdf'
        manifest = json.loads((ROOT / f'scripts/{slug}_masks.json').read_text())
        self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(), manifest['source_sha256'])
        original = PdfReader(source)
        cleaned = PdfReader(ROOT / f'lecture_notes/{slug}_note.pdf')
        self.assertEqual(len(original.pages), page_count)
        self.assertEqual(len(cleaned.pages), page_count)
        changed = 0
        for number, (a, b) in enumerate(zip(original.pages, cleaned.pages), 1):
            self.assertEqual(a.extract_text(), b.extract_text(), f'page {number}')
            self.assertEqual(a.mediabox, b.mediabox)
            old = ContentStream(a.get_contents(), original).operations
            new = ContentStream(b.get_contents(), cleaned).operations
            self.assertEqual(len(old), len(new))
            allowed = {i for pair in manifest['pages'].get(str(number), []) for i in pair}
            for index, ((args_a, op_a), (args_b, op_b)) in enumerate(zip(old, new)):
                if index in allowed:
                    self.assertIn(op_a, (b'f', b'f*', b'S'))
                    self.assertEqual((args_b, op_b), ([], b'n'))
                    changed += 1
                else:
                    self.assertEqual((str(args_a), op_a), (str(args_b), op_b), (number, index))
        self.assertEqual(changed, changed_operators)

    def test_chapter6_part2_changes_only_18_reviewed_masks(self):
        source = ROOT / 'lecture_notes/lecture10_original.pdf'
        manifest = json.loads((ROOT / 'scripts/lecture10_masks.json').read_text())
        self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(), manifest['source_sha256'])
        original = PdfReader(source)
        cleaned = PdfReader(ROOT / 'lecture_notes/lecture10_note.pdf')
        self.assertEqual(len(original.pages), 24)
        self.assertEqual(len(cleaned.pages), 24)
        changed = 0
        for number, (a, b) in enumerate(zip(original.pages, cleaned.pages), 1):
            self.assertEqual(a.extract_text(), b.extract_text(), f'page {number}')
            self.assertEqual(a.mediabox, b.mediabox)
            old = ContentStream(a.get_contents(), original).operations
            new = ContentStream(b.get_contents(), cleaned).operations
            self.assertEqual(len(old), len(new))
            allowed = {i for pair in manifest['pages'].get(str(number), []) for i in pair}
            for index, ((args_a, op_a), (args_b, op_b)) in enumerate(zip(old, new)):
                if index in allowed:
                    self.assertIn(op_a, (b'f', b'f*', b'S'))
                    self.assertEqual((args_b, op_b), ([], b'n'))
                    changed += 1
                else:
                    self.assertEqual((str(args_a), op_a), (str(args_b), op_b), (number, index))
        self.assertEqual(changed, 36)

    def test_chapter6_part1_changes_only_12_reviewed_masks(self):
        source = ROOT / 'lecture_notes/lecture09_original.pdf'
        manifest = json.loads((ROOT / 'scripts/lecture09_masks.json').read_text())
        self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(), manifest['source_sha256'])
        original = PdfReader(source)
        cleaned = PdfReader(ROOT / 'lecture_notes/lecture09_note.pdf')
        self.assertEqual(len(original.pages), 16)
        self.assertEqual(len(cleaned.pages), 16)
        changed = 0
        for number, (a, b) in enumerate(zip(original.pages, cleaned.pages), 1):
            self.assertEqual(a.extract_text(), b.extract_text(), f'page {number}')
            self.assertEqual(a.mediabox, b.mediabox)
            old = ContentStream(a.get_contents(), original).operations
            new = ContentStream(b.get_contents(), cleaned).operations
            self.assertEqual(len(old), len(new))
            allowed = {i for pair in manifest['pages'].get(str(number), []) for i in pair}
            for index, ((args_a, op_a), (args_b, op_b)) in enumerate(zip(old, new)):
                if index in allowed:
                    self.assertIn(op_a, (b'f', b'f*', b'S'))
                    self.assertEqual((args_b, op_b), ([], b'n'))
                    changed += 1
                else:
                    self.assertEqual((str(args_a), op_a), (str(args_b), op_b), (number, index))
        self.assertEqual(changed, 24)

    def test_chapter5_changes_only_39_reviewed_masks(self):
        source = ROOT / 'lecture_notes/lecture07_original.pdf'
        manifest = json.loads((ROOT / 'scripts/lecture07_masks.json').read_text())
        self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(), manifest['source_sha256'])
        original = PdfReader(source)
        cleaned = PdfReader(ROOT / 'lecture_notes/lecture07_note.pdf')
        self.assertEqual(len(original.pages), 37)
        self.assertEqual(len(cleaned.pages), 37)
        changed = 0
        for number, (a, b) in enumerate(zip(original.pages, cleaned.pages), 1):
            self.assertEqual(a.extract_text(), b.extract_text(), f'page {number}')
            self.assertEqual(a.mediabox, b.mediabox)
            old = ContentStream(a.get_contents(), original).operations
            new = ContentStream(b.get_contents(), cleaned).operations
            self.assertEqual(len(old), len(new))
            allowed = {i for pair in manifest['pages'].get(str(number), []) for i in pair}
            for index, ((args_a, op_a), (args_b, op_b)) in enumerate(zip(old, new)):
                if index in allowed:
                    self.assertIn(op_a, (b'f', b'f*', b'S'))
                    self.assertEqual((args_b, op_b), ([], b'n'))
                    changed += 1
                else:
                    self.assertEqual((str(args_a), op_a), (str(args_b), op_b), (number, index))
        self.assertEqual(changed, 78)

    def test_chapter4_changes_only_21_reviewed_masks(self):
        source = ROOT / 'lecture_notes/lecture05_original.pdf'
        manifest = json.loads((ROOT / 'scripts/lecture05_masks.json').read_text())
        self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(), manifest['source_sha256'])
        original = PdfReader(source)
        cleaned = PdfReader(ROOT / 'lecture_notes/lecture05_note.pdf')
        self.assertEqual(len(original.pages), 53)
        self.assertEqual(len(cleaned.pages), 53)
        changed = 0
        for number, (a, b) in enumerate(zip(original.pages, cleaned.pages), 1):
            self.assertEqual(a.extract_text(), b.extract_text(), f'page {number}')
            self.assertEqual(a.mediabox, b.mediabox)
            old = ContentStream(a.get_contents(), original).operations
            new = ContentStream(b.get_contents(), cleaned).operations
            self.assertEqual(len(old), len(new))
            allowed = {i for pair in manifest['pages'].get(str(number), []) for i in pair}
            for index, ((args_a, op_a), (args_b, op_b)) in enumerate(zip(old, new)):
                if index in allowed:
                    self.assertIn(op_a, (b'f', b'f*', b'S'))
                    self.assertEqual((args_b, op_b), ([], b'n'))
                    changed += 1
                else:
                    self.assertEqual((str(args_a), op_a), (str(args_b), op_b), (number, index))
        self.assertEqual(changed, 42)

    def test_chapter3_changes_only_reviewed_paint_operators(self):
        source = ROOT / 'lecture_notes/lecture03_original.pdf'
        manifest = json.loads((ROOT / 'scripts/lecture03_masks.json').read_text())
        self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(), manifest['source_sha256'])
        original = PdfReader(source)
        cleaned = PdfReader(ROOT / 'lecture_notes/lecture03_note.pdf')
        self.assertEqual(len(original.pages), 54)
        self.assertEqual(len(cleaned.pages), 54)
        changed = 0
        for number, (a, b) in enumerate(zip(original.pages, cleaned.pages), 1):
            self.assertEqual(a.extract_text(), b.extract_text(), f'page {number}')
            old = ContentStream(a.get_contents(), original).operations
            new = ContentStream(b.get_contents(), cleaned).operations
            self.assertEqual(len(old), len(new))
            allowed = {index for pair in manifest['pages'].get(str(number), []) for index in pair}
            for index, ((args_a, op_a), (args_b, op_b)) in enumerate(zip(old, new)):
                if index in allowed:
                    self.assertIn(op_a, (b'f', b'S'))
                    self.assertEqual((args_b, op_b), ([], b'n'))
                    changed += 1
                else:
                    self.assertEqual((str(args_a), op_a), (str(args_b), op_b), (number, index))
        self.assertEqual(changed, 108)  # 54 fills and 54 strokes, nothing else.

    def test_chapter2_source_and_manifest(self):
        source = ROOT / 'lecture_notes/lecture02_original.pdf'
        manifest = json.loads((ROOT / 'scripts/lecture02_masks.json').read_text())
        self.assertEqual(hashlib.sha256(source.read_bytes()).hexdigest(), manifest['source_sha256'])
        reader = PdfReader(source)
        for page, pairs in manifest['pages'].items():
            ops = ContentStream(reader.pages[int(page)-1].get_contents(), reader).operations
            for fill, stroke in pairs:
                self.assertEqual(ops[fill][1], b'f')
                self.assertEqual(ops[stroke][1], b'S')

    def test_chapter2_preserves_text_and_images(self):
        original = PdfReader(ROOT / 'lecture_notes/lecture02_original.pdf')
        cleaned = PdfReader(ROOT / 'lecture_notes/lecture02_note.pdf')
        self.assertEqual(len(original.pages), 32)
        self.assertEqual(len(cleaned.pages), 32)
        preserved = {b'Tj', b'TJ', b"'", b'"', b'Do'}
        for a,b in zip(original.pages, cleaned.pages):
            self.assertEqual(a.extract_text(), b.extract_text())
            def ops(page, pdf):
                return [(str(args),op) for args,op in ContentStream(page.get_contents(),pdf).operations if op in preserved]
            self.assertEqual(ops(a,original), ops(b,cleaned))

    def test_chapter1_legacy_path_preserves_text_draw_operations(self):
        reader = PdfReader(ROOT / 'lecture_notes/lecture01_original.pdf')
        writer = PdfWriter(); writer.clone_document_from_reader(reader)
        count=0
        for page in writer.pages:
            def text_ops():
                return [(str(args),op) for args,op in ContentStream(page.get_contents(),writer).operations if op in {b'Tj',b'TJ',b"'",b'"'}]
            before = text_ops()
            count += strip_page_masks(page,writer)
            self.assertEqual(before,text_ops())
        self.assertGreater(count,0)


if __name__ == '__main__':
    unittest.main()
