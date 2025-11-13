# YAPP 모바일 앱 프로젝트

이 문서는 YAPP 모바일 앱 프로젝트의 개발 환경 설정 및 디렉토리 구조에 대한 개요를 제공합니다. 이 프로젝트는 5명의 프론트엔드 팀이 협업하여 모바일 애플리케이션을 개발하기 위해 구성되었습니다.

## 1. 개발 환경 개요

이 프로젝트는 다음과 같은 주요 기술 스택과 도구를 사용하여 개발됩니다.

*   **프레임워크:** React Native
*   **개발 플랫폼:** Expo (Expo Go, EAS Build)
*   **언어:** TypeScript
*   **스타일링:** NativeWind v4 (Tailwind CSS for React Native)
*   **빌드 및 배포:** EAS Build
*   **환경 변수 관리:** `.env` 파일

## 2. 디렉토리 구조

```
.
├── .gemini/
├── .git/
├── .vscode/
├── app/
├── assets/
├── components/
├── constants/
├── node_modules/
├── .gitignore
├── app.json
├── babel.config.js
├── global.css
├── metro.config.js
├── nativewind-env.d.ts
├── package-lock.json
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── .env
├── .env.example
└── eas.json
```

## 3. 파일 및 폴더 설명

### 3.1. 주요 설정 파일

*   **`package.json`**: 프로젝트의 메타데이터, 스크립트, 의존성 패키지 목록을 정의합니다.
*   **`package-lock.json`**: `package.json`에 명시된 의존성 패키지들의 정확한 버전 정보를 기록하여 팀원 간 일관된 의존성 관리를 돕습니다.
*   **`app.json`**: Expo 애플리케이션의 전역 설정 파일입니다. 앱 이름, 아이콘, 스플래시 화면 등 Expo 관련 설정을 포함합니다.
*   **`tsconfig.json`**: TypeScript 컴파일러 설정 파일입니다. `strict` 모드 활성화 및 `@/*` 경로 별칭 등이 정의되어 있습니다.
*   **`babel.config.js`**: Babel 트랜스파일러 설정 파일입니다. `nativewind/babel` 플러그인이 포함되어 Tailwind CSS 클래스를 React Native 스타일로 변환합니다.
*   **`tailwind.config.js`**: Tailwind CSS의 설정 파일입니다. `content` 속성에 Tailwind CSS 클래스를 스캔할 파일 경로가 정의되어 있습니다.
*   **`eas.json`**: EAS Build 설정 파일입니다. `development`, `preview`, `production` 등 다양한 빌드 프로필을 정의하여 앱 빌드 및 배포 과정을 관리합니다.
*   **`metro.config.js`**: React Native의 Metro 번들러 설정 파일입니다.
*   **`.gitignore`**: Git 버전 관리에서 제외할 파일 및 폴더 목록을 정의합니다. `.env` 파일 등이 포함되어 있습니다.
*   **`.env`**: 환경 변수를 저장하는 파일입니다. 민감한 정보나 환경별 설정값을 여기에 저장하며, Git에 커밋되지 않습니다.
*   **`.env.example`**: `.env` 파일에 어떤 환경 변수들이 필요한지 팀원들에게 알려주기 위한 예시 파일입니다.
*   **`global.css`**: NativeWind v4에서 필수적으로 요구하는 전역 스타일 파일입니다. `@import` 지시어를 통해 Tailwind의 기본, 컴포넌트, 유틸리티 스타일을 가져옵니다.
*   **`nativewind-env.d.ts`**: NativeWind 관련 TypeScript 타입 정의 파일입니다. `className` 속성에 대한 타입 오류를 해결합니다.

### 3.2. 주요 디렉토리

*   **`.gemini/`**: Gemini AI 에이전트가 프로젝트의 컨텍스트를 이해하고 일관된 작업을 수행하기 위한 지침 파일(`instructions.md`)을 포함합니다.
*   **`.git/`**: Git 버전 관리 시스템 관련 파일들이 저장되는 숨김 폴더입니다.
*   **`.vscode/`**: VS Code 에디터의 작업 공간 설정 파일들을 포함합니다. (예: 확장 프로그램 추천, 작업 공간 설정)
*   **`app/`**: Expo Router의 파일 시스템 기반 라우팅을 위한 핵심 디렉토리입니다. 앱의 화면 및 레이아웃 파일들이 위치합니다.
    *   `app/_layout.tsx`: 앱의 전역 레이아웃을 정의합니다.
    *   `app/+html.tsx`: 웹 빌드 시 사용되는 HTML 템플릿입니다.
    *   `app/+not-found.tsx`: 존재하지 않는 경로에 대한 404 페이지입니다.
    *   `app/modal.tsx`: 모달 화면을 정의합니다.
    *   `app/(tabs)/`: 탭 내비게이션을 위한 그룹 라우트 디렉토리입니다.
        *   `app/(tabs)/_layout.tsx`: 탭 내비게이션의 레이아웃을 정의합니다.
        *   `app/(tabs)/index.tsx`: 첫 번째 탭 화면입니다.
        *   `app/(tabs)/two.tsx`: 두 번째 탭 화면입니다.
*   **`assets/`**: 이미지, 폰트 등 앱에서 사용되는 정적 자원들을 저장하는 디렉토리입니다.
    *   `assets/fonts/`: 폰트 파일들을 저장합니다.
    *   `assets/images/`: 이미지 파일들을 저장합니다.
*   **`components/`**: 앱 전반에 걸쳐 재사용되는 UI 컴포넌트들을 모아둔 디렉토리입니다.
*   **`constants/`**: 앱 전체에서 사용되는 상수 값들을 정의하는 디렉토리입니다. (예: 색상 팔레트)
*   **`node_modules/`**: `npm` 또는 `yarn`을 통해 설치된 모든 의존성 패키지들이 저장되는 디렉토리입니다.

## 4. 시작하기

1.  **의존성 설치:**
    ```bash
    npm install
    ```
2.  **개발 서버 실행:**
    ```bash
    npm start
    ```
    QR 코드를 스캔하여 Expo Go 앱에서 앱을 확인하세요.

## 5. Gemini AI 에이전트 사용 가이드

이 프로젝트에서 Gemini AI 에이전트와 협업할 때는 다음 지침을 따릅니다.

*   **초기 설정:** 새로운 세션을 시작할 때마다 Gemini에게 `.gemini/instructions.md` 파일을 읽도록 요청하여 프로젝트 컨텍스트를 로드합니다.
    ```
    .gemini/instructions.md 파일 읽어줘
    ```
*   **기술 스택 준수:** Gemini는 React Native, Expo, TypeScript, NativeWind v4를 기반으로 코드를 생성하고 수정합니다.
*   **일관된 스타일:** NativeWind를 사용한 스타일링을 최우선으로 고려합니다.
*   **엄격한 타입:** TypeScript의 `strict` 모드를 준수하며, 모든 코드에는 정확한 타입을 명시합니다.
