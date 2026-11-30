# Lecture 14 · Potential Flow

[학습 노트 읽기](https://leejinh0225.github.io/MC2102-Fluid/lecture14.html) · [가림막 제거 PDF](../../lecture_notes/lecture14_note.pdf) · [원본 PDF](../../lecture_notes/lecture14_original.pdf)

Week 14 · Chapter 8 강의 한 편(1시간 5분 40초)과 슬라이드 33쪽을 대조했습니다. 캡션은 녹화 시작 기준의 대표 구간을 표시합니다. 33쪽은 종료 직전 약 4초 동안 화면에 나온 PDF 요약입니다.

- [영어 TXT](./lecture.txt) · [자막 SRT](./lecture.srt) · [구간 JSON](./lecture.json)
- [슬라이드 대응표](./slide-map.json) · [교정 이력](./corrections.json)

## 전사와 검수

faster-whisper `turbo`를 영어 고정, CUDA float16, VAD, 단어 시각 기록 설정으로 실행했습니다. 전체 160구간을 강의자료와 문맥에 대조해 78구간에 용어 교정이나 주석을 반영했습니다. 구간 번호와 시작·종료 시각을 보존하고, 수정한 문장에서는 원시 단어별 시각을 비웠습니다. 슬라이드 전환과 주요 수식·그림의 필기를 화면 표본으로 검토했습니다. `[Review note: …]`는 편집자 주석입니다.

6쪽의 수업 필기와 전사에서 유동함수의 두 번째 속도 성분에 붙는 음수 부호를 확인했습니다. 순환은 반시계방향 적분을 양으로 잡았으며, 29–32쪽의 양력 부호는 각 그림의 자유류와 순환 화살표를 기준으로 대조했습니다. 영어 연습문항 10개는 강의 내용을 바탕으로 작성했습니다.

원본 PDF를 보존하고 13개 페이지의 답안 가림막 28개를 제거한 학습용 사본을 제공합니다. 녹화·원시 전사·모델 캐시는 비공개 작업 폴더에 보관합니다.
