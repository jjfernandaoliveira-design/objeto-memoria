/* Objeto Memória • Início
   Expõe as funções para os botões e inicia o app. */

// =========================================================================
// GLOBAL EXPOSURE & INITIALIZATION
// =========================================================================
try {
  Object.assign(window, {
    openPlannerModal,
    closePlannerModal,
    setPlannerTab,
    toggleMinimumDayMode,
    updateTopPriorityText,
    toggleTopPriorityDone,
    applyTomorrowPriorityToToday,
    addPlannerInboxItem,
    promoteInboxToPriority,
    toggleDailyReminderEnabled,
    updateDailyReminderTime,
    archiveTodayToHistory,
    addPlannerGoal,
    updatePlannerGoalField,
    updatePlannerGoalProgress,
    removePlannerGoal,
    openInboxModal,
    closeInboxModal,
    selectInboxTag,
    toggleInboxLegendEditor,
    updateInboxLegendPreset,
    addInboxLegendPreset,
    removeInboxLegendPreset,
    updateInboxItemField,
    addInboxItem,
    removeInboxItem,
    routeInboxItem,
    setSelectedInboxTarget,
    toggleRoutedPostitDone,
    updateRoutedPostitField,
    removeRoutedPostit,
    returnRoutedPostitToInbox,
    openDrawer,
    closeDrawer,
    toggleDrawerFullscreen,
    toggleDirectEditMode,
    handleNodeClick,
    autoAlignNodes,
    startCapsuleResize,
    startCapsuleHeightResize,
    startNodeRadiusResize,
    resetDirectEditDimensions,
    startBranchDrag,
    openQuickNodeEditor,
    closeQuickNodeEditor,
    updateBranchCapsuleWidth,
    openDailyCheckinModal,
    closeDailyCheckinModal,
    setModalCheckinMood,
    toggleModalCheckinClass,
    toggleCustomBlocksMenu,
    addDomainCustomBlock,
    removeDomainCustomBlock,
    updateDomainCustomBlockField,
    toggleDomainCustomBlockDone,
    addDomainBlockCheckItem,
    toggleDomainBlockCheckItem,
    removeDomainBlockCheckItem,
    updateWeeklyPlanField,
    updateWeeklyDayField,
    toggleWeeklyGeneralCheck,
    addWeeklyGeneralCheck,
    removeWeeklyGeneralCheck,
    updateWeeklyReviewField,
    updateShutdownField,
    addGeneralDeadline,
    addActivitySubtask,
    toggleActivitySubtask,
    removeActivitySubtask,
    focusSubtask,
    setCheckinMood,
    updateDailyDate,
    addDailyMinutes,
    toggleCheckinClass,
    toggleDailyChecklistItem,
    addDailyChecklistItem,
    removeDailyChecklistItem,
    updateDailyChecklistText,
    updateArcaboucoField,
    updateSectionLabel,
    handleDrawerHeaderEdit,
    selectQuadTerm,
    toggleAddCourseForm,
    toggleCoursesListExpanded,
    createQuadCourse,
    selectActiveCourse,
    deleteQuadCourse,
    updateCourseMeta,
    adjustCourseAbsences,
    addCourseAbsenceLog,
    removeCourseAbsenceLog,
    addCourseAssessment,
    updateCourseAssessment,
    removeCourseAssessment,
    setQuinzenalWeek,
    openGlobalSearchModal,
    closeGlobalSearchModal,
    setGlobalSearchQuery,
    navigateFromGlobalSearch,
    addBibItem,
    cycleBibStatus,
    updateBibField,
    removeBibItem,
    sendBibToArcabouco,
    addActivityItem,
    cycleActivityStatus,
    updateActivityField,
    removeActivityItem,
    addStudyBlock,
    toggleStudyBlockDone,
    updateStudyBlockField,
    removeStudyBlock,
    setGradPomodoroMode,
    resetGradPomodoro,
    toggleGradPomodoro,
    speakEnglishText,
    markMistakeReviewed,
    promoteMistakeToArcabouco,
    engGoWeek, engGoSession, engTogglePt, engReveal, engChip, engChipUndo, engChipReset, engRedo,
    engCheckMontar, engCheckTyped, engSelfGrade, engLab, engWeekendNote, engMarco, engLabToArcabouco,
    engCopyForClaude, engStartFocus, engSpeakAnswer, engSkipWeek, fmAccessToday, fmAccessOn, fmUndoAccess, fmToggleUnit, fmSetField, fmSetUnitTitle, fmAddNote, fmEditNote, fmDeleteNote, engCompleteSession, engSetPref, engSetStart, engOpenWeek,
    selfAddAffirmation, selfUpdateAffirmation, selfToggleHabit, selfArchiveAffirmation, selfRestoreAffirmation,
    selfUpdateArchivedNote, selfNextAffirmation, selfWrite, selfChangeQuestion, openWritingFocus, selfMonthlyField,
    openMonthReading, selfLetter, selfUpdateQuestion, selfAddQuestion, selfRemoveQuestion, openFocus, closeFocus,
    addDream, pickBoardImages, updateBoardImageCaption, askDeleteBoardImage, boardImageToDream, openBoardImage,
    updateDreamField, setDreamField, askDeleteDream, pickDreamImage, removeDreamImage, dreamStepFocus,
    dreamStepToDeadline, linkDreamSelf, openDream, openContemplate, contemplateGo, dreamStepSaved, celebrate,
    addDeadlineFromToday, dlSetTime, restartNotebook,
    setTouchPref, setUiPref, setGradViewYear, showMoreList, toggleForm, activateEdit, dlDone, dlDrop, dlAskMove, dlMove, dlStep, dlStartFocus, dlFinishFocus, dismissWelcomeBack, engMini,
    enableAgendaFeed, disableAgendaFeed, copyAgendaUrl, publishAgenda,
    addDailyMistakeEntry,
    removeDailyMistakeEntry,
    toggleStudyTimer,
    setFreeConsumptionFilter,
    addFreeConsumptionItem,
    cycleFreeConsumptionStatus,
    updateFreeConsumptionField,
    removeFreeConsumptionItem,
    promoteFreeConsumptionToArcabouco,
    addTrajectoryItem,
    updateTrajectoryField,
    removeTrajectoryItem,
    setArcaboucoSearch,
    setArcaboucoFilter,
    addArcaboucoItem,
    removeArcaboucoItem,
    applyEditorialPalette,
    applyStudioStyleCombo,
    updateManualColor,
    updateTextStyleField,
    updateIdentityField,
    updateBranchField,
    moveBranchOrder,
    toggleBranchVisibility,
    addCustomBranch,
    removeCustomBranch,
    updateCustomBranchNotes,
    updateMapLayoutSlider,
    updateMapLayoutSpread,
    toggleShowCapsules,
    setNodeCircleStyle,
    saveDailySnapshot,
    restoreDailySnapshot,
    setJourneyTimelineFilter,
    addJourneyDiaryNote,
    exportBackupJson,
    triggerJsonImport,
    handleJsonImportFile,
    exportMarkdownSummary,
    handleResetDefaultsClick,
    connectSync,
    unlockSync,
    enableEncryption,
    setYearView,
    setEnglishVoice,
    setEnglishVoiceRate,
    testEnglishVoice,
    setEvoTab,
    setAppView,
    exportCalendarIcs,
    updateTermCalendarField,
    toggleHabitToday,
    addHabit,
    updateHabitField,
    removeHabit,
    refreshHabitViews,
    updateDailyReflection,
    updateMonthlyReviewField,
    archiveReview,
    disconnectSync,
    syncNow
  });
} catch (err) {
  console.error('Erro ao registrar handlers globais:', err);
}

async function initializeApp() {
  if (window.__appInitialized) return;
  window.__appInitialized = true;
  try {
    await bootStorage();
    applyThemeVariables();
    checkReturnAfterGap();
    applyAppView();
    applyTouchPrefs();
    applyCalmPrefs();
    watchLayers();
    updateInboxBadge();
    renderRadialMap();
    checkAutoDailyCheckinOnStart();
    startDailyReminderWatcher();
    registerOfflineServiceWorker();
    if (isSyncOn()) setTimeout(runSync, 600);
    if ('speechSynthesis' in window) {
      pickNaturalFemaleEnglishVoice();
      window.speechSynthesis.onvoiceschanged = () => {
        pickNaturalFemaleEnglishVoice();
        if (activeDrawerDomain === 'ingles') renderDrawerContent('ingles'); // a lista de vozes chega depois
      };
    }
    if (Array.isArray(window.__pendingModalCalls) && window.__pendingModalCalls.length) {
      const queue = window.__pendingModalCalls.splice(0);
      queue.forEach(item => {
        if (typeof window[item.fnName] === 'function') {
          window[item.fnName].apply(window, item.args);
        }
      });
    }
  } catch (err) {
    console.error('Erro na inicialização:', err);
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
