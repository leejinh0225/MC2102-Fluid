# Lecture 10 · Viscous Flow in Ducts, Part 2

[학습 노트 읽기](https://leejinh0225.github.io/MC2102-Fluid/lecture10.html) · [가림막 제거 PDF](../../lecture_notes/lecture10_note.pdf) · [원본 PDF](../../lecture_notes/lecture10_original.pdf)

Week 10의 본강의와 복습 영상 두 편을 Chapter 6 Part 2 PDF 24쪽과 대조했습니다. 각 영상은 **별도의 00:00:00 시간축**을 사용합니다.

| 영상 | 길이 | 구간 | 교정·주석 반영 | 자료 |
|---|---|---|---|---|
| Part 2 본강의 | 84분 11초 | 179 | 59 | [TXT](./part02/lecture.txt) · [SRT](./part02/lecture.srt) · [JSON](./part02/lecture.json) · [교정 이력](./part02/corrections.json) |
| Review & quiz | 29분 49초 | 74 | 25 | [TXT](./review/lecture.txt) · [SRT](./review/lecture.srt) · [JSON](./review/lecture.json) · [교정 이력](./review/corrections.json) |

[슬라이드·퀴즈 대응표](./slide-map.json)는 본강의의 대표 주제 구간과 복습 Q1–Q9의 시각을 구분합니다. 본강의는 1–23쪽을 다루며, 앞쪽 슬라이드로 잠깐 돌아가는 구간도 있습니다. 캡션은 프레임 단위의 전환 목록이 아닙니다. 24쪽은 별도 화면 설명을 확인하지 못한 PDF 종합 정리입니다.

## 전사와 검수

- 기존 `transcribe_english.py`, faster-whisper `turbo`, 영어 고정, CUDA float16과 VAD를 사용했습니다. 원시 전사는 비공개 staging에 보관합니다.
- 전체 253구간을 PDF·문맥과 대조했습니다. 예제, 주요 식·화면 필기, 복습 퀴즈의 문항·답은 표본 프레임으로 확인했습니다. 전 구간의 축어 청취 검증은 아닙니다.
- 원본 구간 인덱스와 시작·종료 시각을 보존했습니다. 삭제한 구간은 없습니다. 교정된 구간의 단어별 시각은 수정 문장과 맞지 않으므로 비웁니다.
- `[Review note: …]`는 편집자 주석이며 교수님 발화가 아닙니다. 불명확한 수식 발화를 완성된 문장으로 만들어 넣지 않았습니다.
- RANS 응력과 응력의 발산, 벽면 영역, 경사관의 지름·높이차, 정압 차와 손실 압력, 박리와 질량 보존을 구별했습니다. 노트에는 사용할 식을 먼저 제시하고 원자료 대조를 별도 보강 카드에 두었습니다.
- Q7의 “층류 마찰계수는 거칠기에 의존한다”는 정오 판별 질문입니다. 답은 False이며 질문을 주장으로 바꾸지 않았습니다.

영상·음성·원시 전사는 공개 Git에 포함하지 않습니다.
