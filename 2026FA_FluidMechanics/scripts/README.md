# 전처리·검증 도구

## `remove_trailing_pdf_masks.py`

PowerPoint에서 PDF 끝부분에 덧씌운 흰색 답 가림막만 제거합니다. 원본 파일을 덮어쓰지 않으며, 텍스트나 이미지가 섞인 꼬리 블록은 안전을 위해 거부합니다.

```powershell
python .\remove_trailing_pdf_masks.py source.pdf cleaned.pdf
```

필요 패키지: `pypdf`

Chapter 2의 일부 가림막은 뒤쪽 텍스트보다 먼저 삽입되어 있습니다. 검토한 위치만 지정한 `lecture02_masks.json`을 추가로 사용합니다. 원본 SHA-256이 일치할 때만 적용하며, 텍스트·이미지가 아닌 해당 사각형의 채우기와 테두리 출력만 억제합니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture02_original.pdf ..\lecture_notes\lecture02_note.pdf --interleaved-manifest .\lecture02_masks.json
```

Chapter 3은 가림막 뒤에 이미지·텍스트가 이어지는 페이지가 있으므로, 끝부분 자동 제거를 사용하지 않고 검토한 54개 가림막의 채우기·테두리만 억제합니다. 아래 명령의 `--manifest-only`는 SHA-256이 일치하는 manifest가 반드시 필요합니다. 원본 텍스트·이미지·경로·좌표변환은 유지합니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture03_original.pdf ..\lecture_notes\lecture03_note.pdf --interleaved-manifest .\lecture03_masks.json --manifest-only
```

원본 페이지 전체와 결과 렌더링을 시각 검토했으며, `test_pdf_masks.py`는 Chapter 3에서 지정한 paint 연산 외에는 바뀌지 않았는지 검사합니다.

## `render_pdf_slides.ps1`

정리용 PDF를 웹 노트용 `1440 × 1080` JPG로 변환하고 파일명을 `slide-01.jpg` 형식으로 정규화합니다. 기존 이미지가 있으면 기본적으로 중단합니다.

```powershell
.\render_pdf_slides.ps1 -InputPdf ..\lecture_notes\lecture01_note.pdf `
  -OutputDirectory ..\site\assets\slides\lecture01
```

필요 도구: Poppler의 `pdftoppm`

## `transcribe_english.py`

비공개 영상 또는 음성 파일을 직접 읽어 영어 STT를 수행합니다. 기본 엔진은 `faster-whisper 1.2.1`, 모델은 `turbo`, 언어는 영어로 고정하며 Silero VAD로 긴 무음 구간을 줄입니다.

결과는 타임스탬프가 있는 `lecture.txt`, 자막 `lecture.srt`, 검수용 메타데이터 `lecture.json`입니다. 원시 결과에는 수업 외 대화가 섞일 수 있으므로 먼저 비공개 staging 폴더에 출력합니다.

```powershell
python -m venv ..\..\.venv-stt
..\..\.venv-stt\Scripts\python.exe -m pip install -r .\requirements-stt.txt

..\..\.venv-stt\Scripts\python.exe .\transcribe_english.py `
  "<lecture01 video>" `
  --output-dir "..\..\private-materials\transcription-staging\lecture01"
```

- GPU 사용: `requirements-stt-gpu.txt`를 설치한 뒤 `--device cuda --compute-type float16`
- CPU 사용: `--device cpu --compute-type int8`
- 긴 반복 오인식 재검토: `--no-condition-on-previous-text --chunk-length 15 --word-timestamps`. 기존 기본 설정은 유지하며 재검토본은 별도 staging 폴더에 저장합니다.
- 첫 실행은 모델을 내려받으며, 기본 캐시는 Git에서 제외되는 `private-materials/models/faster-whisper/`입니다.
- 시스템 FFmpeg는 필요하지 않습니다. `faster-whisper`가 PyAV로 영상을 직접 디코딩합니다.

Windows에서 `cublas64_12.dll` 또는 `cudnn64_9.dll` 오류가 나면 NVIDIA 공식 pip 런타임을 포함한 GPU 요구사항을 설치합니다. 스크립트는 가상환경 안의 DLL 디렉터리를 자동으로 등록합니다.

```powershell
..\..\.venv-stt\Scripts\python.exe -m pip install -r .\requirements-stt-gpu.txt
```

## `review_transcript.py`

비공개 원시 JSON과 검토한 교정 manifest를 결합해 공개 가능한 `TXT/SRT/JSON`을 만듭니다. 교정된 구간은 더 이상 단어별 시간이 정확히 대응하지 않으므로 해당 구간의 원시 word timestamp를 제거하고, 원본 구간 번호를 `source_index`로 보존합니다.

```powershell
python .\review_transcript.py raw.json corrections.json ..\transcripts\lecture01 --force
```

## `extract_audio.ps1`

별도 WAV나 M4A가 필요할 때 비공개 녹화의 첫 번째 오디오 트랙을 추출하는 선택 도구입니다. STT의 필수 단계는 아닙니다.

- `Transcription` 기본값: mono 16 kHz PCM WAV
- `Archive`: mono AAC 96 kbps M4A
- 출력 파일이 이미 있으면 `-Force` 없이는 덮어쓰지 않음

```powershell
.\extract_audio.ps1 -InputVideo "<lecture01 video>"
.\extract_audio.ps1 -InputVideo "<lecture01 video>" -Mode Archive
```

필요 도구: FFmpeg. PATH에 없으면 `-FfmpegPath "<path to ffmpeg.exe>"`를 지정합니다.

## Chapter 4 / Lecture 5 가림막

53쪽 중 10쪽의 답안 가림막 21개만 제거합니다. 원래 수식을 덧씌워 수정한 흰색 패치는 보존합니다. 11쪽의 한 가림막은 `f*`(even-odd fill) 연산자이므로 manifest의 검토 대상에 한해 `f`와 `f*`를 허용합니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture05_original.pdf ..\lecture_notes\lecture05_note.pdf --interleaved-manifest .\lecture05_masks.json --manifest-only
python .\test_pdf_masks.py
node --test .\lecture05.test.mjs
```

원본 SHA-256, 53쪽의 텍스트·그리기 연산자와 42개 허용 변경(21개의 채우기·테두리)을 검사합니다. 원본 PDF 자체는 수정하지 않습니다.

## Chapter 5 / Lecture 7 가림막

37쪽 중 13쪽의 답안 가림막 39개를 지정합니다. 그림의 흰 배경까지 지우지 않도록 확인된 연산만 변경합니다. 원본과 제거본의 페이지별 텍스트와 다른 그리기 연산이 보존되는지 검사합니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture07_original.pdf ..\lecture_notes\lecture07_note.pdf --interleaved-manifest .\lecture07_masks.json --manifest-only
python .\test_pdf_masks.py
node --test .\lecture07.test.mjs
```

## Chapter 6 Part 1 / Lecture 9 가림막

16쪽 중 8쪽의 답안 가림막 12개를 제거합니다. `lecture09_masks.json`은 원본 SHA-256에 연결되며, 확인한 채우기·테두리 연산 24개만 비활성화합니다. 배경과 원본 수식은 보존합니다. 원자료의 수식 대조는 HTML 해설에서 별도로 다룹니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture09_original.pdf ..\lecture_notes\lecture09_note.pdf --interleaved-manifest .\lecture09_masks.json --manifest-only
python .\test_pdf_masks.py
node --test .\lecture09.test.mjs
```

Week 9 Part 1 전사는 기존 `transcribe_english.py`의 영어 `turbo` 모델과 `review_transcript.py`를 사용합니다. 원시 결과는 `private-materials/transcription-staging/lecture09/`, 검수본·교정 manifest·대응표는 `transcripts/lecture09/`에 둡니다.

## Chapter 6 Part 2 / Lecture 10 가림막

24쪽 중 8쪽에서 답안 가림막 18개를 제거합니다. `lecture10_masks.json`의 원본 SHA-256과 지정된 채우기·테두리 연산 36개만 변경하며, 그림 배경과 원본 수식은 보존합니다. 원본·제거본 전체 페이지를 렌더링하여 확인했습니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture10_original.pdf ..\lecture_notes\lecture10_note.pdf --interleaved-manifest .\lecture10_masks.json --manifest-only
python .\test_pdf_masks.py
node --test .\lecture10.test.mjs
```

Week 10 본강의·복습의 원시 전사는 `private-materials/transcription-staging/lecture10/part02/`와 `review/`에 보관합니다. 기존 영어 `turbo` 전사 및 manifest 기반 교정 절차를 사용하며, 공개 전사 두 편의 시간축을 각각 보존합니다. 검증은 24쪽의 템플릿, PDF 지정 연산, 전사 253구간의 시각·인덱스, 퀴즈 9문항, 경사관 예제의 에너지 수지와 Colebrook 잔차를 포함합니다.

## Chapter 7 Part 1 / Lecture 11 가림막

29쪽 중 13쪽의 답안 가림막 33개를 제거합니다. `lecture11_masks.json`은 원본 SHA-256에 연결되며 지정된 채우기·테두리 66개 연산만 비활성화합니다. 도표의 흰 배경, 21쪽의 기존 패치 및 원본 수식은 보존했습니다. 원본·제거본 29쪽 전체를 렌더링하여 대조했습니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture11_original.pdf ..\lecture_notes\lecture11_note.pdf --interleaved-manifest .\lecture11_masks.json --manifest-only
python .\test_pdf_masks.py
node --test .\lecture11.test.mjs
```

Week 11 Part 1은 기존 영어 `turbo` 전사와 manifest 기반 교정 절차를 사용합니다. 원시 전사는 `private-materials/transcription-staging/lecture11/`, 공개 검수본은 `transcripts/lecture11/`에 보관합니다. 검증은 전체 204구간의 시각·형식 일치, PDF 지정 연산, Blasius 경계값 문제의 독립 수치해, 두께 적분 및 수중익 예제의 양면 항력을 포함합니다.

## Chapter 7 Part 2 / Lecture 12 가림막

원본 PDF 19쪽 중 7쪽의 답안 가림막 12개를 확인했습니다. 원본 해시에 연결된 `lecture12_masks.json`으로 채우기·테두리 24개 연산을 비활성화합니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture12_original.pdf ..\lecture_notes\lecture12_note.pdf --interleaved-manifest .\lecture12_masks.json --manifest-only
python .\test_pdf_masks.py
```

## Chapter 8 / Lecture 14 가림막

13개 페이지의 답안 가림막 28개에 해당하는 채우기·테두리 56개 연산을 제거합니다. 18쪽의 기존 수식 패치와 도표·주석은 보존합니다.

```powershell
python .\remove_trailing_pdf_masks.py ..\lecture_notes\lecture14_original.pdf ..\lecture_notes\lecture14_note.pdf --interleaved-manifest .\lecture14_masks.json --manifest-only
python .\test_pdf_masks.py
```

## 검증기

- `validate_site.mjs`: 읽기 버튼 우선순위, 중립색 PDF 두 버튼, 템플릿·섹션·카드 구조, 제목 연결, 이미지 순서, 링크와 공개 문구를 검사
- `validate_lecture_site.py`: 완성된 렉처 HTML의 페이지 수, 이미지 순서·해상도, 목차와 개인정보 경계를 검사
- `lecture_layout.test.mjs`: 색상 상속, 잘못된 카드 중첩, 표 스타일 오용, 이미지 순서와 버튼 강조 오류를 의도적으로 만들어 검사기가 거부하는지 확인

저장소 루트에서 `node --test 2026FA_FluidMechanics/scripts/lecture_layout.test.mjs`를 실행합니다.
