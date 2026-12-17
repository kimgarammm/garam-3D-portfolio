# 김가람 · 3D 포트폴리오

[작업실 둘러보기](https://kimgarammm.github.io/garam-3D-portfolio/)

React와 Three.js로 만든 인터랙티브 포트폴리오입니다. 벽에 걸린 노선도에서 프로젝트 13건을, 창가 모니터에서 기술 스택을, 책상 위 노트에서 핵심 역량을 볼 수 있습니다.

- 드래그로 작업실을 회전하고 휠이나 두 손가락으로 확대합니다.
- 프로젝트 상세 화면에서 좌우 방향키로 이동하고 `Esc`로 돌아갑니다.
- WebGL을 지원하지 않는 브라우저에서는 메뉴에서 내용을 바로 열 수 있습니다.

## 로컬 실행

Node.js 24와 pnpm 11.1.2를 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

경력과 기술 스택, 핵심 역량은 [src/portfolio.js](src/portfolio.js)에서 수정합니다. 작업실 모델과 애니메이션은 [src/studio](src/studio)에 있습니다.

## 배포

`pnpm build`로 빌드하고 `pnpm preview`로 결과를 확인합니다. `main` 브랜치에 푸시하면 [GitHub Actions](../../actions/workflows/pages.yml)가 빌드한 `dist` 폴더를 GitHub Pages에 게시합니다.

글꼴은 [Pretendard Variable](https://github.com/orioncactus/pretendard)을 사용합니다.
