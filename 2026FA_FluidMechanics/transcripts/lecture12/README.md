# Lecture 12 · Flow Past Immersed Bodies, Part 2

[학습 노트 읽기](https://leejinh0225.github.io/MC2102-Fluid/lecture12.html) · [가림막 제거 PDF](../../lecture_notes/lecture12_note.pdf) · [원본 PDF](../../lecture_notes/lecture12_original.pdf)

Week 12 Part 2 강의 54분 45초와 Chapter 7 Part 2 슬라이드 19쪽을 대조했습니다. 마지막 요약까지 각 캡션에 영상 시작 기준의 대표 주제 구간을 표시했습니다.

- [영어 스크립트 TXT](./lecture.txt) · [자막 SRT](./lecture.srt) · [구간 JSON](./lecture.json)
- [슬라이드 대응표](./slide-map.json) · [교정 이력](./corrections.json)

## 전사와 검수

영어 강의를 faster-whisper `turbo`로 전사했습니다. 영어 고정, CUDA float16, VAD를 사용했습니다. 전체 128구간을 슬라이드·문맥과 대조했으며, 주제 전환과 주요 그림·필기는 영상에서 표본 확인했습니다. 60구간에 용어 교정이나 편집자 주석을 반영했습니다. 모든 구간의 번호와 시작·종료 시각을 보존했으며, 교정된 구간의 단어별 원시 시각은 비웠습니다.

`[Review note: …]`는 발화에 덧붙인 편집자 주석입니다. 10쪽 원기둥의 층류 박리에는 White 8판 그림 7.13의 항력계수 1.2를 사용합니다. 슬라이드 본문과 강의에서 제시한 0.5는 교재의 구 예제 값과 일치합니다. 15쪽 말뚝 예제에서는 주어진 속도의 제곱을 사용해 항력과 바닥 모멘트를 다시 계산했습니다. 실속각과 플랩 효과는 18쪽의 NACA 0009 곡선에 맞춰 설명했습니다.

원본 배포 PDF를 보존하고 7쪽의 답안 가림막 12개를 제거한 사본을 함께 제공합니다. 녹화와 원시 전사는 비공개 작업 폴더에 보관합니다.
