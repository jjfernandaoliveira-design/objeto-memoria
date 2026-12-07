/* Objeto Memória • Estado da interface
   Variáveis da interface (painel aberto, filtros, timers). */

let state = getDefaultState(); // substituído pelo caderno salvo em bootStorage()
let activeDrawerDomain = null;
let isDrawerFullscreen = false;
let isDirectEditMode = false;
let showAddCourseForm = false;
let isCoursesListExpanded = false;
let arcaboucoSearch = '';
let arcaboucoFilter = 'Todos';
let freeConsumptionSectorFilter = 'Todos';
let freeConsumptionStatusFilter = 'Todos';
let selectedInboxTag = 'Ideia';
let selectedInboxColor = '#F6E7B4';
let selectedInboxTarget = '';
let showInboxLegendEditor = false;
let activePlannerTab = 'semana';
let expandedCustomBlocksDomains = {};
let clickTimer = null;
const DOUBLE_CLICK_DELAY = 240;
let draggingBranchId = null;
let dragOffset = { x: 0, y: 0 };
let resizingCapsuleBranchId = null;
let resizeStart = { x: 0, width: 360 };
let resizingCapsuleHeightBranchId = null;
let resizeHeightStart = { y: 0, height: 59 };
let resizingNodeRadiusTarget = null;
let resizeRadiusStart = { x: 0, y: 0, radius: 34 };
let gradPomodoroBaseMinutes = 25;
let gradPomodoroPhase = 'focus';
let gradPomodoroSeconds = 25 * 60;
let gradPomodoroRunning = false;
let gradPomodoroInterval = null;
let timerSeconds = 15 * 60;
let timerRunning = false;
let timerInterval = null;
let resetArmed = false;
