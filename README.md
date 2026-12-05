# Linear Algebra, drawn: introductory linear algebra in 15 chapters / 선형대수 15장

Fifteen chapters in English and Korean: linear systems and Gaussian elimination, matrix operations, the inverse, solution spaces, determinants and Cramer's rule, dot products and projections, subspaces, independence, basis and dimension, rank, Gram–Schmidt, least squares, linear transformations, eigenvalues and eigenvectors, diagonalization and symmetric matrices, and applications (differential equations, quadratic forms, numerical methods).
한국어 + English 15장: 연립방정식과 Gaussian elimination, 행렬 연산, 역행렬, 해 공간, determinant와 Cramer's rule, dot product와 projection, subspace, 일차독립·basis·dimension, rank, Gram–Schmidt, least squares, 선형변환, eigenvalue와 eigenvector, 대각화와 symmetric 행렬, 응용 (미분방정식, quadratic form, 수치 계산).

- Website / 웹사이트: https://15weeks.github.io/linear-algebra/ (Korean / 한국어: https://15weeks.github.io/linear-algebra/index-KR.html)
- Source / 원본 파일: https://github.com/15weeks/linear-algebra

## How the chapters work / 장을 읽는 법
- Points and vectors can be dragged; 3D figures rotate when you drag an empty spot (double-click returns to the starting view). Elimination runs one row operation per click, with the matrix, the equations and the planes changing together.
- 점과 vector는 끌 수 있고, 3D 그림은 빈 곳을 끌면 돈다 (두 번 누르면 처음 각도). 소거는 누를 때마다 행 연산 하나씩, 행렬·식·평면이 함께 바뀐다.
- Every key formula is derived in a numbered "derivation strip": step pictures with the formula piece of each step in the same colour as the full formula.
- 중요한 식마다 번호 붙은 '유도 띠': 단계 그림과, 큰 식과 같은 색으로 칠한 단계마다의 식 조각.
- Each chapter ends with 7 problems, 6 exam-style problems (solutions open on click) and 3 MATLAB exercises.
- 장마다 연습 문제 7개, 시험 대비 문제 6개 (풀이는 눌러서 펼침), MATLAB 실습 3개.

## Use and copy / 쓰기와 copy
- Keep the whole site: **Fork** this repository, or **Code → Download ZIP** and open `index.html` (works offline; only the font comes from the web).
- 사이트 전체: 이 repository를 **Fork**하거나 **Code → Download ZIP**으로 받아 `index.html`을 연다 (인터넷 없이도 열린다; 글꼴만 web에서).

## Sources and credits / 출처
- The topic list follows the University of Maryland MATH 240 (Introduction to Linear Algebra) course page; the chapters, figures, examples and problems are original.
- 주제 목록은 University of Maryland MATH 240 (Introduction to Linear Algebra) 강의 소개 page를 따랐고, 장·그림·예제·문제는 모두 새로 만든 것이다.
- Further reading points to section numbers of the free textbook *Understanding Linear Algebra* (David Austin; CC BY 4.0) and to lecture numbers of MIT OpenCourseWare 18.06 (Gilbert Strang); nothing is copied from them.
- 더 읽을 곳은 무료 교과서 *Understanding Linear Algebra* (David Austin; CC BY 4.0)의 절 번호와 MIT OpenCourseWare 18.06 (Gilbert Strang)의 강의 번호만 적었다 (내용 복사 없음).
- `tools/chNN_numbers.py` recompute every number in each chapter (Python with numpy, sympy, scipy). The MATLAB exercises' expected values were checked with the same calculations in Python.
- `tools/chNN_numbers.py`가 장마다 모든 숫자를 다시 계산한다 (Python, numpy, sympy, scipy). MATLAB 실습의 기대값은 같은 계산을 Python으로 확인했다.
- KaTeX (MIT license) is bundled in `assets/katex/` for offline formulas. The figures use two small engines with no external library: `assets/la2d.js` (plane figures and exact row reduction) and `assets/la3d.js` (3D).
