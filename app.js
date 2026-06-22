const rawInput = document.querySelector("#rawInput");
const loadSampleBtn = document.querySelector("#loadSampleBtn");
const localAnalyzeBtn = document.querySelector("#localAnalyzeBtn");
const aiAnalyzeBtn = document.querySelector("#aiAnalyzeBtn");
const resetBtn = document.querySelector("#resetBtn");
const apiKeyInput = document.querySelector("#apiKeyInput");
const saveApiKeyBtn = document.querySelector("#saveApiKeyBtn");
const deleteApiKeyBtn = document.querySelector("#deleteApiKeyBtn");
const apiKeyStatus = document.querySelector("#apiKeyStatus");
const analysisNotice = document.querySelector("#analysisNotice");
const totalCount = document.querySelector("#totalCount");
const criticalCount = document.querySelector("#criticalCount");
const highCount = document.querySelector("#highCount");
const riskScore = document.querySelector("#riskScore");
const riskStatus = document.querySelector("#riskStatus");
const resultTableBody = document.querySelector("#resultTableBody");
const copyJsonBtn = document.querySelector("#copyJsonBtn");
const riskDistribution = document.querySelector("#riskDistribution");
const categoryDistribution = document.querySelector("#categoryDistribution");
const riskChartCanvas = document.querySelector("#riskChart");
const categoryChartCanvas = document.querySelector("#categoryChart");

let riskChartInstance = null;
let categoryChartInstance = null;

const OPENAI_API_KEY_STORAGE_KEY = "securex_api_key";
const OPENAI_RESPONSES_API_URL = "https://api.openai.com/v1/responses";
const MODEL_NAME = "gpt-4o-mini";

// 브라우저에서 파일 직접 열기 환경을 고려해 원본 txt와 동일한 예비 샘플 데이터를 함께 보관합니다.
const fallbackSampleText = `# SecureX VOC & Error Log Sample
# 용도: 모듈2 기술 VOC 및 에러 로그 분석 대시보드 실습용
# 주의: 모든 데이터는 교육용 가상 데이터입니다. 실제 고객명, IP, 계정, 로그 원문은 포함되어 있지 않습니다.

============================================================
[로그 샘플 A: NAC 인증 실패 트래픽]
============================================================

[2026-05-26 14:22:01] [INFO] [SecureX-Gateway] Connection established from IP: [MASKED_INTERNAL_IP_01]
[2026-05-26 14:22:03] [WARN] [SecureX-Auth] Attempting agent-based authentication for User: user_sample_03
[2026-05-26 14:22:05] [ERROR] [SecureX-Auth] DB_CONNECTION_REFUSED - Failed to query employee roster database.
[2026-05-26 14:22:05] [ERROR] [SecureX-Core] AUTH_FAIL - Policy block applied. Redirecting target to Captive Portal.
[2026-05-26 14:22:08] [INFO] [SecureX-Gateway] Packet dropped for unauthorized device.

VOC:
금일 오후부터 일부 개발팀 사용자가 사내망 인증에 실패하고 있습니다. CWP 화면이 반복 표시되며 네트워크 접속이 되지 않는다고 합니다.

------------------------------------------------------------

[로그 샘플 B: Agent Offline]
------------------------------------------------------------

[2026-05-26 15:04:12] [INFO] [SecureX-Agent] Agent heartbeat check started for Node: node-sample-014
[2026-05-26 15:04:15] [WARN] [SecureX-Agent] KeepAlive delayed. Last successful heartbeat: 11 minutes ago.
[2026-05-26 15:04:20] [ERROR] [SecureX-Agent] AGENT_OFFLINE - Agent status changed to offline in management console.
[2026-05-26 15:04:24] [WARN] [SecureX-Policy] Policy delivery pending. Agent communication unavailable.

VOC:
관리 콘솔에서 특정 지점 PC들의 Agent 상태가 회색으로 표시됩니다. 정책도 정상적으로 반영되지 않는 것 같습니다.

------------------------------------------------------------

[로그 샘플 C: 정책 미적용]
------------------------------------------------------------

[2026-05-26 15:31:02] [INFO] [SecureX-Policy] Policy update requested by admin_sample_01
[2026-05-26 15:31:07] [WARN] [SecureX-Policy] Group mapping mismatch detected for department group: sample_sales
[2026-05-26 15:31:09] [ERROR] [SecureX-Policy] POLICY_DELAY - Updated control policy not applied to 12 endpoints.
[2026-05-26 15:31:12] [INFO] [SecureX-Core] Previous policy remains active for affected nodes.

VOC:
보안 정책을 변경했는데 특정 부서 사용자에게만 반영되지 않습니다. 다른 부서는 정상적으로 적용된 것으로 보입니다.

------------------------------------------------------------

[로그 샘플 D: CWP 표시 실패]
------------------------------------------------------------

[2026-05-26 16:02:11] [INFO] [SecureX-CWP] Captive Portal redirect requested.
[2026-05-26 16:02:13] [WARN] [SecureX-DNS] DNS response unavailable for blocked node.
[2026-05-26 16:02:15] [ERROR] [SecureX-CWP] CWP_REDIRECT_FAIL - Block page could not be displayed.
[2026-05-26 16:02:16] [WARN] [SecureX-Browser] HTTPS/HSTS behavior may prevent redirect page rendering.

VOC:
차단된 단말에서 안내 페이지가 표시되지 않고 브라우저 오류만 보입니다. HTTPS 사이트 접속 시 주로 발생합니다.

------------------------------------------------------------

[로그 샘플 E: SSL 인증서 오류]
------------------------------------------------------------

[2026-05-26 16:25:34] [INFO] [SecureX-Console] Admin console access requested.
[2026-05-26 16:25:36] [WARN] [SecureX-Console] Browser certificate warning reported by administrator.
[2026-05-26 16:25:37] [ERROR] [SecureX-Console] SSL_CERT_WARNING - Certificate validation failed or certificate expired.
[2026-05-26 16:25:40] [INFO] [SecureX-Console] Admin session not established.

VOC:
관리 콘솔 접속 시 인증서가 신뢰되지 않는다는 경고가 표시됩니다. Chrome과 Edge에서 모두 동일하게 보입니다.

------------------------------------------------------------

[로그 샘플 F: EDR 위협 탐지]
------------------------------------------------------------

[2026-05-26 17:10:02] [INFO] [SecureX-EDR] File execution monitored: sample_tool.exe
[2026-05-26 17:10:04] [WARN] [SecureX-EDR] ML engine detected suspicious behavior pattern.
[2026-05-26 17:10:05] [ERROR] [SecureX-EDR] EDR_THREAT_DETECTED - Possible malware behavior detected by ML rule.
[2026-05-26 17:10:07] [INFO] [SecureX-EDR] Agent alert displayed to endpoint user.

VOC:
EDR에서 악성코드 탐지 알림이 발생했습니다. 탐지 파일이 실제 악성인지 오탐인지 확인이 필요합니다.

------------------------------------------------------------

[로그 샘플 G: 프로세스 강제종료]
------------------------------------------------------------

[2026-05-26 17:42:18] [INFO] [SecureX-EDR] Monitoring process: sample_business_app.exe
[2026-05-26 17:42:20] [WARN] [SecureX-EDR] YARA pattern matched suspicious file behavior.
[2026-05-26 17:42:21] [ERROR] [SecureX-EDR] PROCESS_TERMINATED - Threat response policy terminated process.
[2026-05-26 17:42:22] [INFO] [SecureX-EDR] Response action completed.

VOC:
업무 프로그램 실행 직후 프로그램이 종료됩니다. 사용자는 EDR 알림이 잠깐 표시되었다고 합니다.

------------------------------------------------------------

[로그 샘플 H: BSoD 보고]
------------------------------------------------------------

[2026-05-27 09:12:44] [WARN] [SecureX-EDR] Endpoint reboot event detected after agent update.
[2026-05-27 09:13:02] [ERROR] [SecureX-Endpoint] BSOD_REPORTED - Blue screen reported by endpoint user.
[2026-05-27 09:13:05] [INFO] [SecureX-EDR] Memory dump collection required.
[2026-05-27 09:13:07] [WARN] [SecureX-EDR] Agent Full Log requested for driver conflict analysis.

VOC:
EDR Agent 설치 이후 일부 PC에서 블루스크린이 발생했습니다. memory.dmp와 Agent Full 로그가 필요한지 확인 부탁드립니다.

------------------------------------------------------------

[로그 샘플 I: 타임아웃 트래픽]
------------------------------------------------------------

[2026-05-27 10:04:12] [INFO] [SecureX-EDR] Monitoring active process: build_svc.exe
[2026-05-27 10:04:15] [WARN] [SecureX-Network] Unusual socket activity detected. Inspecting payload behaviors.
[2026-05-27 10:04:20] [ERROR] [SecureX-EDR] TIMEOUT - Handshake delayed over 5000ms. Remote internal DB connection severed.
[2026-05-27 10:04:20] [INFO] [SecureX-EDR] No malicious signature found.

VOC:
빌드 서버 연동 중 간헐적으로 타임아웃이 발생합니다. 악성 행위는 아닌 것 같지만 네트워크 지연 여부를 확인하고 싶습니다.

------------------------------------------------------------

[로그 샘플 J: 정상 사이트 오탐 차단]
------------------------------------------------------------

[2026-05-27 10:42:51] [INFO] [SecureX-Web] URL classification requested for business portal.
[2026-05-27 10:42:53] [WARN] [SecureX-Web] Business portal matched restricted category rule.
[2026-05-27 10:42:54] [ERROR] [SecureX-Web] WEB_BLOCK - Normal business website blocked by policy.
[2026-05-27 10:42:56] [INFO] [SecureX-Policy] Whitelist review required.

VOC:
정상 업무 사이트가 차단되었습니다. 오탐으로 보이며 화이트리스트 등록이 필요한지 확인하고 싶습니다.`;

// OpenAI API 연결 전까지 사용할 키워드 기반 VOC/로그 분류 기준입니다.
const classificationRules = {
  AUTH: {
    label: "인증/접근 제어",
    codes: {
      AUTH_FAIL: {
        severity: "HIGH",
        summary: "인증 실패 발생",
        action: "인증 로그와 접근 정책, 사용자 계정 상태를 확인하세요."
      },
      CERT_EXPIRED: {
        severity: "MEDIUM",
        summary: "인증서 만료 가능성 감지",
        action: "인증서 만료일과 신뢰 체인 구성을 확인하세요."
      },
      MFA_BYPASS: {
        severity: "CRITICAL",
        summary: "다중 인증 우회 시도 감지",
        action: "해당 계정을 잠금 처리하고 인증 우회 경로를 즉시 조사하세요."
      },
      TOKEN_INVALID: {
        severity: "MEDIUM",
        summary: "유효하지 않은 토큰 사용 감지",
        action: "토큰 발급 이력과 세션 만료 정책을 확인하세요."
      }
    }
  },
  ENDPOINT: {
    label: "단말/에이전트",
    codes: {
      AGENT_OFFLINE: {
        severity: "HIGH",
        summary: "에이전트 오프라인 발생",
        action: "에이전트 서비스 상태와 관리 서버 통신 상태를 확인하세요."
      },
      AGENT_CRASH: {
        severity: "HIGH",
        summary: "에이전트 비정상 종료 발생",
        action: "에이전트 크래시 로그와 최근 업데이트 이력을 확인하세요."
      },
      BSOD_REPORTED: {
        severity: "CRITICAL",
        summary: "단말 블루스크린 보고",
        action: "메모리 덤프와 드라이버 충돌 로그를 수집해 분석하세요."
      }
    }
  },
  POLICY: {
    label: "정책/설정",
    codes: {
      POLICY_DELAY: {
        severity: "MEDIUM",
        summary: "정책 반영 지연 발생",
        action: "정책 배포 큐와 그룹 매핑 상태를 확인하세요."
      },
      POLICY_VIOLATION: {
        severity: "HIGH",
        summary: "정책 위반 이벤트 감지",
        action: "위반 대상과 정책 예외 필요 여부를 검토하세요."
      },
      CONFIG_ERROR: {
        severity: "MEDIUM",
        summary: "설정 오류 가능성 감지",
        action: "최근 설정 변경 내역과 적용 범위를 점검하세요."
      }
    }
  },
  NETWORK: {
    label: "네트워크/연결",
    codes: {
      TIMEOUT: {
        severity: "MEDIUM",
        summary: "네트워크 타임아웃 발생",
        action: "연결 지연 구간과 서버 응답 시간을 확인하세요."
      },
      CONNECTION_RESET: {
        severity: "MEDIUM",
        summary: "연결 재설정 발생",
        action: "방화벽, 프록시, 세션 유지 정책을 확인하세요."
      },
      DNS_FAIL: {
        severity: "HIGH",
        summary: "DNS 조회 실패 발생",
        action: "DNS 서버 응답과 도메인 정책 설정을 확인하세요."
      },
      PACKET_LOSS: {
        severity: "MEDIUM",
        summary: "패킷 손실 발생",
        action: "네트워크 품질과 구간별 손실률을 점검하세요."
      }
    }
  },
  WEB: {
    label: "웹/CWP/차단",
    codes: {
      CWP_REDIRECT_FAIL: {
        severity: "MEDIUM",
        summary: "CWP 안내 페이지 표시 실패",
        action: "리다이렉트 정책, DNS 응답, HTTPS 예외 설정을 확인하세요."
      },
      SSL_CERT_WARNING: {
        severity: "HIGH",
        summary: "SSL 인증서 경고 발생",
        action: "인증서 유효성, 만료일, 브라우저 신뢰 저장소를 확인하세요."
      },
      WEB_BLOCK: {
        severity: "MEDIUM",
        summary: "웹사이트 차단 이벤트 발생",
        action: "URL 분류 결과와 화이트리스트 등록 필요 여부를 검토하세요."
      }
    }
  },
  EDR: {
    label: "위협 탐지/대응",
    codes: {
      EDR_THREAT_DETECTED: {
        severity: "CRITICAL",
        summary: "EDR 위협 탐지 발생",
        action: "대상 단말을 격리하고 탐지 파일과 행위 로그를 분석하세요."
      },
      PROCESS_TERMINATED: {
        severity: "HIGH",
        summary: "위협 대응 정책에 따른 프로세스 종료",
        action: "종료된 프로세스의 정상 업무 영향과 탐지 근거를 확인하세요."
      },
      FILE_DELETED: {
        severity: "HIGH",
        summary: "위협 대응에 따른 파일 삭제",
        action: "삭제 파일 경로와 원본 해시, 복구 필요 여부를 확인하세요."
      }
    }
  },
  SYSTEM: {
    label: "시스템/서버",
    codes: {
      DB_CONNECTION_REFUSED: {
        severity: "HIGH",
        summary: "DB 연결 거부 발생",
        action: "DB 서비스 상태, 네트워크 ACL, 인증 서버 연결 설정을 확인하세요."
      },
      MEMORY_OVERFLOW: {
        severity: "CRITICAL",
        summary: "메모리 오버플로우 가능성 감지",
        action: "서버 메모리 사용량과 관련 프로세스 덤프를 즉시 분석하세요."
      }
    }
  }
};

const severityColors = {
  CRITICAL: "#EF4444",
  HIGH: "#F97316",
  MEDIUM: "#EAB308",
  LOW: "#22C55E"
};

const severityScores = {
  CRITICAL: 10,
  HIGH: 5,
  MEDIUM: 2,
  LOW: 1
};

const severityOrder = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3
};

const errorRuleList = Object.entries(classificationRules).flatMap(([category, categoryRule]) =>
  Object.entries(categoryRule.codes).map(([errorCode, codeRule]) => ({
    category,
    categoryLabel: categoryRule.label,
    errorCode,
    ...codeRule
  }))
);

let currentAnalysisResults = [];

async function loadSampleData() {
  try {
    const response = await fetch("securex_voc_logs_sample.txt");

    if (!response.ok) {
      throw new Error("샘플 파일을 불러오지 못했습니다.");
    }

    rawInput.value = await response.text();
    showNotice("샘플 데이터를 불러왔습니다.");
  } catch (error) {
    rawInput.value = fallbackSampleText;
    showNotice("브라우저 보안 정책으로 txt 파일을 직접 읽지 못해 내장 샘플 데이터를 불러왔습니다.");
  }
}

function runLocalSampleAnalysis() {
  const rawText = rawInput.value.trim();

  if (!rawText) {
    rawInput.focus();
    showNotice("분석할 VOC 또는 에러 로그 원문을 입력하세요.");
    return;
  }

  currentAnalysisResults = analyzeLogByKeyword(rawText);
  renderDashboard(currentAnalysisResults);
  showNotice("API를 사용하지 않는 데모 분석입니다.");
}

async function runAiAnalysis() {
  const rawText = rawInput.value.trim();
  const apiKey = getSavedApiKey();

  if (!rawText) {
    rawInput.focus();
    showNotice("분석할 VOC 또는 에러 로그 원문을 입력하세요.");
    return;
  }

  if (!apiKey) {
    showNotice("OpenAI API Key가 없습니다. API Key를 저장한 뒤 AI 분석을 실행하세요.");
    apiKeyInput.focus();
    return;
  }

  setAiAnalyzeLoading(true);
  showNotice("AI 분석 중입니다...");

  try {
    currentAnalysisResults = await analyzeLogWithOpenAI(rawText, apiKey);
    renderDashboard(currentAnalysisResults);
    showNotice("OpenAI API 기반 AI 분석이 완료되었습니다.");
  } catch (error) {
    showNotice(error.message || "분석 중 문제가 발생했습니다. 입력값과 API Key를 확인해 주세요.");
  } finally {
    setAiAnalyzeLoading(false);
  }
}

function renderDashboard(results) {
  const sortedResults = sortResultsBySeverity(results).map((item, index) => ({
    ...item,
    id: index + 1
  }));

  currentAnalysisResults = sortedResults;
  renderSummary(sortedResults);
  renderDistributionPanels(sortedResults);
  renderResultTable(sortedResults);
}

async function analyzeLogWithOpenAI(rawText, apiKey) {
  let response;

  try {
    response = await fetch(OPENAI_RESPONSES_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        input: [
          {
            role: "developer",
            content: buildAiSystemPrompt()
          },
          {
            role: "user",
            content: rawText
          }
        ]
      })
    });
  } catch (error) {
    throw new Error("분석 중 문제가 발생했습니다. 입력값과 API Key를 확인해 주세요.");
  }

  if (!response.ok) {
    throw new Error(getOpenAiErrorMessage(response.status));
  }

  const data = await response.json();
  const outputText = extractResponseText(data);
  let parsedResults;

  try {
    parsedResults = parseAiAnalysisResults(outputText);
  } catch (error) {
    throw new Error("AI 응답을 표 형식으로 변환하지 못했습니다. 다시 시도해 주세요.");
  }

  return normalizeAnalysisResults(parsedResults, rawText);
}

function buildAiSystemPrompt() {
  return `
너는 SecureX 기술 VOC 및 에러 로그 분석 도우미입니다.
아래 분류 기준만 사용해서 입력 로그를 분석하세요.
응답은 반드시 JSON 배열만 반환하세요.
설명 문장, 마크다운, 코드블록, 주석, 접두사, 접미사를 넣지 마세요.

분류 기준:
${JSON.stringify(classificationRules, null, 2)}

반환 형식:
[
  {
    "id": 1,
    "severity": "HIGH",
    "category": "AUTH",
    "categoryLabel": "인증/접근 제어",
    "errorCode": "AUTH_FAIL",
    "summary": "인증 실패 발생",
    "affectedCount": 1,
    "action": "인증 로그 확인",
    "rawText": "원본 로그 일부"
  }
]

규칙:
- severity는 CRITICAL, HIGH, MEDIUM, LOW 중 하나만 사용하세요.
- category는 AUTH, ENDPOINT, POLICY, NETWORK, WEB, EDR, SYSTEM 중 하나만 사용하세요.
- errorCode는 분류 기준에 있는 코드만 사용하세요.
- 동일 errorCode가 여러 줄에서 발견되면 하나의 항목으로 묶고 affectedCount에 건수를 표시하세요.
- rawText는 판단 근거가 되는 원본 로그 일부만 짧게 넣으세요.
- 분류 기준과 일치하는 코드가 없으면 빈 배열 []을 반환하세요.
`.trim();
}

function extractResponseText(data) {
  if (typeof data.output_text === "string") {
    return data.output_text;
  }

  const output = data.output || [];
  const textBlocks = output.flatMap((item) => item.content || []);
  const text = textBlocks
    .map((block) => block.text || "")
    .filter(Boolean)
    .join("\n");

  if (!text) {
    throw new Error("AI 응답에서 분석 결과 텍스트를 찾지 못했습니다.");
  }

  return text;
}

function parseAiAnalysisResults(outputText) {
  const cleanedText = extractJsonArrayText(outputText);

  const parsed = JSON.parse(cleanedText);

  if (!Array.isArray(parsed)) {
    throw new Error("AI 응답이 배열 형식이 아닙니다.");
  }

  return parsed;
}

function extractJsonArrayText(outputText) {
  const trimmedText = outputText.trim();
  const codeBlockMatch = trimmedText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidateText = codeBlockMatch ? codeBlockMatch[1].trim() : trimmedText;
  const startIndex = candidateText.indexOf("[");
  const endIndex = candidateText.lastIndexOf("]");

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    throw new Error("JSON 배열을 찾지 못했습니다.");
  }

  return candidateText.slice(startIndex, endIndex + 1);
}

function getOpenAiErrorMessage(status) {
  if (status === 401) {
    return "API Key가 유효하지 않습니다.";
  }

  if (status === 429) {
    return "API 호출 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.";
  }

  if (status >= 500) {
    return "OpenAI 서버 오류입니다. 잠시 후 다시 시도해 주세요.";
  }

  return "분석 중 문제가 발생했습니다. 입력값과 API Key를 확인해 주세요.";
}

function normalizeAnalysisResults(results, rawText) {
  return results
    .filter((item) => {
      const category = String(item.category || "").toUpperCase();
      const errorCode = String(item.errorCode || "").toUpperCase();

      return classificationRules[category]?.codes[errorCode];
    })
    .map((item, index) => {
      const category = String(item.category || "").toUpperCase();
      const errorCode = String(item.errorCode || "").toUpperCase();
      const requestedSeverity = String(item.severity || "").toUpperCase();
      const rule = classificationRules[category].codes[errorCode];
      const categoryLabel = classificationRules[category].label;
      const severity = ["CRITICAL", "HIGH", "MEDIUM", "LOW"].includes(requestedSeverity)
        ? requestedSeverity
        : rule.severity;

      return {
        id: index + 1,
        severity,
        category,
        categoryLabel,
        errorCode,
        summary: item.summary || rule.summary,
        affectedCount: Number(item.affectedCount) || 1,
        action: item.action || rule.action,
        rawText: item.rawText || findMatchedLines(rawText, errorCode).slice(0, 2).join("\n")
      };
    });
}

function saveApiKey() {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    showNotice("저장할 OpenAI API Key를 입력하세요.");
    apiKeyInput.focus();
    return;
  }

  localStorage.setItem(OPENAI_API_KEY_STORAGE_KEY, apiKey);
  apiKeyInput.value = "";
  updateApiKeyStatus();
  showNotice("OpenAI API Key가 실습용 LocalStorage에 저장되었습니다.");
}

function deleteApiKey() {
  localStorage.removeItem(OPENAI_API_KEY_STORAGE_KEY);
  apiKeyInput.value = "";
  updateApiKeyStatus();
  showNotice("저장된 OpenAI API Key를 삭제했습니다.");
}

function getSavedApiKey() {
  return localStorage.getItem(OPENAI_API_KEY_STORAGE_KEY) || "";
}

function updateApiKeyStatus() {
  apiKeyStatus.textContent = getSavedApiKey() ? "저장됨" : "미저장";
}

function showNotice(message) {
  analysisNotice.textContent = message;
}

function setAiAnalyzeLoading(isLoading) {
  aiAnalyzeBtn.disabled = isLoading;
  aiAnalyzeBtn.textContent = isLoading ? "AI 분석 중..." : "AI 분석 실행";
}

function analyzeLogByKeyword(rawText) {
  const detectedItems = errorRuleList
    .map((rule) => {
      const matchedLines = findMatchedLines(rawText, rule.errorCode);

      if (matchedLines.length === 0) {
        return null;
      }

      return {
        ...rule,
        affectedCount: matchedLines.length,
        rawText: matchedLines.slice(0, 2).join("\n")
      };
    })
    .filter(Boolean)
    .sort((firstItem, secondItem) => rawText.indexOf(firstItem.errorCode) - rawText.indexOf(secondItem.errorCode));

  return detectedItems.map((item, index) => ({
    id: index + 1,
    severity: item.severity,
    category: item.category,
    categoryLabel: item.categoryLabel,
    errorCode: item.errorCode,
    summary: item.summary,
    affectedCount: item.affectedCount,
    action: item.action,
    rawText: item.rawText
  }));
}

function findMatchedLines(rawText, errorCode) {
  return rawText
    .split(/\r?\n/)
    .filter((line) => line.includes(errorCode))
    .map((line) => line.trim());
}

function renderSummary(results) {
  const totalAffectedCount = sumAffectedCount(results);
  const score = calculateRiskScore(results);

  totalCount.textContent = totalAffectedCount;
  criticalCount.textContent = sumAffectedCountBySeverity(results, "CRITICAL");
  highCount.textContent = sumAffectedCountBySeverity(results, "HIGH");
  riskScore.textContent = score;
  riskStatus.textContent = getRiskStatus(score);
  riskStatus.className = `risk-status ${getRiskStatusClass(score)}`;
}

function renderDistributionPanels(results) {
  destroyCharts();

  if (results.length === 0) {
    setChartMessage(riskDistribution, "분류 기준과 일치하는 위험도 항목이 없습니다.");
    setChartMessage(categoryDistribution, "분류 기준과 일치하는 카테고리가 없습니다.");
    return;
  }

  if (typeof Chart === "undefined") {
    setChartMessage(riskDistribution, "Chart.js를 불러오지 못해 차트를 표시할 수 없습니다.");
    setChartMessage(categoryDistribution, "Chart.js를 불러오지 못해 차트를 표시할 수 없습니다.");
    return;
  }

  const riskItems = [
    { label: "CRITICAL", count: sumAffectedCountBySeverity(results, "CRITICAL"), color: severityColors.CRITICAL },
    { label: "HIGH", count: sumAffectedCountBySeverity(results, "HIGH"), color: severityColors.HIGH },
    { label: "MEDIUM", count: sumAffectedCountBySeverity(results, "MEDIUM"), color: severityColors.MEDIUM },
    { label: "LOW", count: sumAffectedCountBySeverity(results, "LOW"), color: severityColors.LOW }
  ];

  const categoryItems = countGroupedValues(results, "category").map((item, index) => {
    const matchedResult = results.find((result) => result.category === item.label);

    return {
      ...item,
      label: item.label,
      detailLabel: matchedResult.categoryLabel,
      color: ["#38bdf8", "#2dd4bf", "#a78bfa", "#facc15", "#fb923c", "#f87171", "#2dd4bf"][index % 7]
    };
  });

  setChartCanvasVisible(riskDistribution);
  setChartCanvasVisible(categoryDistribution);
  renderRiskDoughnutChart(riskItems);
  renderCategoryHorizontalBarChart(categoryItems);
}

function sumAffectedCount(results) {
  return results.reduce((sum, item) => sum + item.affectedCount, 0);
}

function sumAffectedCountBySeverity(results, severity) {
  return results
    .filter((item) => item.severity === severity)
    .reduce((sum, item) => sum + item.affectedCount, 0);
}

function sortResultsBySeverity(results) {
  return [...results].sort((firstItem, secondItem) => {
    const severityDifference = severityOrder[firstItem.severity] - severityOrder[secondItem.severity];

    if (severityDifference !== 0) {
      return severityDifference;
    }

    return firstItem.id - secondItem.id;
  });
}

function calculateRiskScore(results) {
  const totalScore = results.reduce((sum, item) => {
    return sum + severityScores[item.severity] * item.affectedCount;
  }, 0);

  return Math.min(totalScore, 100);
}

function getRiskStatus(score) {
  if (score >= 80) {
    return "위험";
  }

  if (score >= 50) {
    return "경고";
  }

  if (score >= 20) {
    return "주의";
  }

  return "정상";
}

function getRiskStatusClass(score) {
  if (score >= 80) {
    return "risk-status-danger";
  }

  if (score >= 50) {
    return "risk-status-warning";
  }

  if (score >= 20) {
    return "risk-status-caution";
  }

  return "risk-status-normal";
}

function countGroupedValues(results, key) {
  const counts = results.reduce((result, item) => {
    result[item[key]] = (result[item[key]] || 0) + item.affectedCount;
    return result;
  }, {});

  return Object.entries(counts).map(([label, count]) => ({ label, count }));
}

function renderRiskDoughnutChart(items) {
  riskChartInstance = new Chart(riskChartCanvas, {
    type: "doughnut",
    data: {
      labels: items.map((item) => item.label),
      datasets: [
        {
          data: items.map((item) => item.count),
          backgroundColor: items.map((item) => item.color),
          borderColor: "#08131d",
          borderWidth: 3,
          hoverOffset: 8
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: {
          position: "right",
          labels: {
            color: "#E8F2F8",
            boxWidth: 14,
            boxHeight: 14,
            padding: 14
          }
        },
        tooltip: {
          callbacks: {
            label(context) {
              const total = context.dataset.data.reduce((sum, value) => sum + value, 0);
              const value = context.raw;
              const percent = total > 0 ? Math.round((value / total) * 100) : 0;
              return `${context.label}: ${value}건 (${percent}%)`;
            }
          }
        }
      }
    }
  });
}

function renderCategoryHorizontalBarChart(items) {
  categoryChartInstance = new Chart(categoryChartCanvas, {
    type: "bar",
    data: {
      labels: items.map((item) => `${item.label} · ${item.detailLabel}`),
      datasets: [
        {
          label: "발생 건수",
          data: items.map((item) => item.count),
          backgroundColor: "#38BDF8",
          borderColor: "#7DD3FC",
          borderWidth: 1,
          borderRadius: 6,
          barThickness: 22
        }
      ]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            color: "#DDEAF2",
            precision: 0
          },
          grid: {
            color: "rgba(157, 176, 191, 0.18)"
          }
        },
        y: {
          ticks: {
            color: "#DDEAF2",
            font: {
              size: 12
            }
          },
          grid: {
            color: "rgba(157, 176, 191, 0.08)"
          }
        }
      },
      plugins: {
        legend: {
          labels: {
            color: "#E8F2F8"
          }
        },
        tooltip: {
          callbacks: {
            label(context) {
              return `발생 건수: ${context.raw}건`;
            }
          }
        }
      }
    }
  });
}

function destroyCharts() {
  if (riskChartInstance) {
    riskChartInstance.destroy();
    riskChartInstance = null;
  }

  if (categoryChartInstance) {
    categoryChartInstance.destroy();
    categoryChartInstance = null;
  }
}

function setChartMessage(panel, message) {
  const messageElement = panel.querySelector(".empty-message");
  const canvas = panel.querySelector("canvas");

  messageElement.textContent = message;
  messageElement.hidden = false;
  canvas.hidden = true;
}

function setChartCanvasVisible(panel) {
  const messageElement = panel.querySelector(".empty-message");
  const canvas = panel.querySelector("canvas");

  messageElement.hidden = true;
  canvas.hidden = false;
}

function renderResultTable(results) {
  if (results.length === 0) {
    resultTableBody.innerHTML = `
      <tr class="empty-row">
        <td colspan="6">분석 결과가 없습니다.</td>
      </tr>
    `;
    return;
  }

  resultTableBody.innerHTML = results
    .map((item) => {
      const riskClass = getRiskClass(item.severity);
      const categoryText = `${item.category} · ${item.categoryLabel}`;

      return `
        <tr>
          <td>${item.id}</td>
          <td><span class="risk-pill ${riskClass}">${item.severity}</span></td>
          <td>${escapeHtml(categoryText)}</td>
          <td>${escapeHtml(item.errorCode)}</td>
          <td>${escapeHtml(item.summary)} (${item.affectedCount}건)</td>
          <td>${escapeHtml(item.action)}</td>
        </tr>
      `;
    })
    .join("");
}

async function copyAnalysisJson() {
  if (currentAnalysisResults.length === 0) {
    showNotice("복사할 분석 결과가 없습니다.");
    return;
  }

  const jsonText = JSON.stringify(currentAnalysisResults, null, 2);

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(jsonText);
    } else {
      copyTextWithFallback(jsonText);
    }

    showNotice("분석 결과 JSON을 클립보드에 복사했습니다.");
  } catch (error) {
    showNotice("브라우저 권한 문제로 JSON을 복사하지 못했습니다.");
  }
}

function copyTextWithFallback(text) {
  const textarea = document.createElement("textarea");

  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();

  const isCopied = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!isCopied) {
    throw new Error("복사 실패");
  }
}

function getRiskClass(severity) {
  if (severity === "CRITICAL") {
    return "risk-critical";
  }

  if (severity === "HIGH") {
    return "risk-high";
  }

  if (severity === "LOW") {
    return "risk-low";
  }

  return "risk-medium";
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function resetDashboard() {
  currentAnalysisResults = [];
  destroyCharts();
  rawInput.value = "";
  totalCount.textContent = "0";
  criticalCount.textContent = "0";
  highCount.textContent = "0";
  riskScore.textContent = "0";
  riskStatus.textContent = "정상";
  riskStatus.className = "risk-status risk-status-normal";
  setChartMessage(riskDistribution, "분석 실행 후 위험도 분포가 표시됩니다.");
  setChartMessage(categoryDistribution, "분석 실행 후 카테고리 현황이 표시됩니다.");
  resultTableBody.innerHTML = `
    <tr class="empty-row">
      <td colspan="6">분석 결과가 없습니다.</td>
    </tr>
  `;
  showNotice("분석 방식을 선택하세요.");
}

loadSampleBtn.addEventListener("click", loadSampleData);
localAnalyzeBtn.addEventListener("click", runLocalSampleAnalysis);
aiAnalyzeBtn.addEventListener("click", runAiAnalysis);
saveApiKeyBtn.addEventListener("click", saveApiKey);
deleteApiKeyBtn.addEventListener("click", deleteApiKey);
copyJsonBtn.addEventListener("click", copyAnalysisJson);
resetBtn.addEventListener("click", resetDashboard);
updateApiKeyStatus();
