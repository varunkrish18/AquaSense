export type WebswingApiRegister = {
    api: {
        [version: string]: (connectionUrl: string) => IWebswingApiFactory;
    };
};
export interface IWebswingApiFactory {
    /**
     * Get the connection URL.
     */
    getUrl: () => string;
    /**
     * Install CSS in the <head> seaction of current document.
     */
    installCSS: () => void;
    /**
     * Get API version.
     */
    getVersion: () => string;
    /**
     * Get the loaded translations, optionally reload.
     */
    getTranslations: (forceReload?: boolean) => Promise<ITranslations>;
    /**
     * Create a new Webswing API.
     */
    createWebswingApi: (i18n?: ITranslations) => Promise<IWebswingApi>;
}
export interface IWebswingApi {
    /**
     * Instantiate Webswing in given div element. Optionally configure startup options and customizations.
     * If element is null, the instance will be created in a detached state (not attached to DOM).
     * A non-null element is initialized normally even if it is not connected to DOM yet.
     * Use setElement() to attach it to a DOM element later.
     */
    bootstrap: (element: HTMLElement | null, options?: WebswingOptions, customization?: (i: IInjectorApi) => void) => IWebswingInstance;
    /**
     * Helper function to extract query parameter from current URL.
     */
    getParam: (name: string) => string | undefined;
}
export interface IWebswingInstance {
    /**
     * This will initiate the connection to Webswing server and start the Swing application. If the autoStart is set to false or not defined in config object, the start function has to be called manually, otherwise the Webswing will call start function automatically.
     */
    start: () => void;
    /**
     * Disconnects the current Webswing session, but leaving the swing application running.
     */
    disconnect: () => void;
    /**
     * Destroys this Webswing instance so that it cannot start again.
     */
    destroy: () => void;
    /**
     * Configure instance options before start.
     */
    configure: (options?: any, appletParams?: any) => void;
    /**
     * Disconnects the current Webswing session with stopping the swing application.
     */
    kill: () => void;
    /**
     * Enables/disables the control of application. If set to false, no user events are sent to the Swing application.
     */
    setControl: (value: boolean) => void;
    /**
     * Notify webswing server that the application needs repaint.
     */
    repaint: () => void;
    /**
     * Returns current instance id.
     */
    instanceId: () => string | undefined;
    /**
     * Returns all instance windows (Swing windows, HtmlPanel windows and internal windows).
     */
    getWindows: (canvasOnly: boolean) => Array<WebswingWindow>;
    /**
     * Returns all instance windows (Swing windows, HtmlPanel windows and internal windows) that are rendered in current browser window.
     */
    getRenderedWindows: (canvasOnly: boolean) => Array<WebswingWindow>;
    /**
     * Find a window by its id.
     */
    getWindowById: (winId: string) => WebswingWindow | undefined;
    /**
     * Find a web component by its id.
     */
    getWebComponentById: (wcId: string) => IInternalWindow | undefined;
    /**
     * Perform an action that triggers server-side listener.
     */
    performAction: (options: IWebActionEvent) => void;
    /**
     * Call an action that triggers server-side listener and returns a Promise which resolves when the server-side action returns.
     */
    callAction: (options: IWebActionEvent) => Promise<IWebActionEvent>;
    /**
     * Log out currently logged in user.
     */
    logout: (tabLogout?: boolean, closeOnSuccess?: boolean) => Promise<void>;
    /**
     * Get information about this instance's connection to server.
     */
    getConnectionInfo: () => IConnectionInfo;
    /**
     * Is this script running in an undocked instance?
     */
    isUndocked: () => boolean;
    /**
     * Get extended API for managing files.
     */
    getFilesManager: () => IExternalFileManager;
    /**
     * Get the host element currently associated with the Webswing instance.
     * When the instance is detached, this element does not contain the Webswing content.
     */
    getElement: () => HTMLElement;
    /**
     * Sets the element for the Webswing instance.
     * - Pass null to detach the instance from DOM (keeps connection alive); repeated detach calls are no-ops
     * - Pass an HTMLElement to attach the instance to that element
     * This is useful when the component is unmounted but you want to preserve the session.
     */
    setElement: (element: HTMLElement | null) => void;
}
export interface IExternalFileManager {
    uploadFile: (file: WebswingFile) => void;
    filesSelected: (files: string[]) => void;
    downloadSelectedFile: () => void;
    deleteSelectedFile: () => void;
    getUploadMaxFileSize: () => number;
    cancelAllUploads: () => void;
    clearUploads: () => void;
    cancelAllDirectDownloads: () => void;
}
export interface IConnectionInfo {
    serverId?: string;
    sessionPoolId?: string;
    tabId?: string;
    instanceId?: string;
    linkedViewUrl?: string;
    linkedViewId?: string;
    linkedViewName?: string;
    webSocketId?: string;
}
export interface ITranslations {
    translate: (key: string, vars?: any) => string;
    getLocale: () => string;
}
export type BootstrapOptions = {
    autoStart?: boolean;
    autoReconnect?: number;
    fetchTimeout?: number;
    disposeCanvasOnDisconnect?: boolean;
    disableLogout?: boolean;
    sessionUnlockPopup?: boolean;
    sessionUnlockPopupInTab?: boolean;
    syncClipboard?: boolean;
    debugLog?: boolean;
    traceLog?: boolean;
    directDrawForceAlpha?: boolean;
    javaCallTimeout?: number;
    useWindowTop?: boolean;
    hideTouchBar?: boolean;
    disableAppDocumentTitle?: boolean;
    accessibilityDisabledByOverride?: boolean;
    multiScreenSupportEnabled?: boolean;
    taskbarEnabled?: boolean;
    taskbarAutoHide?: boolean;
    taskbarSnap?: boolean;
    audioBeepSrc?: string;
    audioPlaybackPingPeriod?: number;
    canvasResizeCheckPeriod?: number;
    undockCanvasResizePeriod?: number;
    undockCheckPeriod?: number;
    undockPendingEventExpiration?: number;
    undockPreloadedHeartbeatPeriod?: number;
    undockPreloadedHeartbeatExpiration?: number;
    undockPreloadedOpenTimeout?: number;
    touchToastPeriod?: number;
    touchTapDelayThreshold?: number;
    touchDoubleTapDelayThreshold?: number;
    touchTapMoveThreshold?: number;
    touchLongPressStartTimeoutPeriod?: number;
    touchScaleHidePeriod?: number;
    touchScaling?: boolean;
    touchStaticScale?: boolean;
    touchStaticScaleWidth?: number;
    touchStaticScaleHeight?: number;
    touchSwipeScroll?: boolean;
    touchModeAutoSwitch?: boolean;
    findHiddenWindowsPeriod?: number;
    findHiddenWindowsThreshold?: number;
    tabHeartbeatPeriod?: number;
    tabHeartbeatCleanupThreshold?: number;
    tabHeartbeatCleanupPeriod?: number;
    requestComponentTreeWaitTime?: number;
    continueOldSessionDialogDismissPeriod?: number;
    servletHeartbeatPeriod?: number;
    sessionTimeoutWarningDialogDismissPeriod?: number;
    applicationBusyDialogDismissPeriod?: number;
    hideDropTargetsPeriod?: number;
    directUploadChunkSize?: number;
    directDownloadCleanupInterval?: number;
    directDownloadCleanupExpiration?: number;
    serveDownloadIframeCleanupInterval?: number;
    killWhenPopupBlocked?: boolean;
    preventWheelEvent?: boolean;
    inputSendPeriod?: number;
    disableMacosOptionkeyFix?: boolean;
    pingCount?: number;
    pingInterval?: number;
    pingMaxLatency?: number;
    pingNotifyIf?: number;
    pingUrl?: string;
    socketHeartbeatTimeout?: number;
    requestTabCloseTimeout?: number;
    uploadDirectories?: boolean;
    deferredTouchSessionTimeout?: number;
    tabActivateRequestTimeout?: number;
    enablePrintViewerRedirect?: boolean;
};
export type WebswingOptions = BootstrapOptions & {
    connectionUrl?: string;
    undockConnectionUrl?: string;
    undockPreloadedWindows?: number;
    onUndockPreloadedWindowInit?: (init: UndockInitData) => Promise<void>;
    securityToken?: string;
    realm?: string;
    args?: string;
    clientId?: string;
    linkedViewId?: string;
    linkedViewName?: string;
    mirrorConnectionUrl?: string;
    mirrorTokenCallback?: () => Promise<string>;
    mirrorSuffixCallback?: () => Promise<string>;
    mirrorMode?: boolean;
    testMode?: boolean;
    recording?: boolean;
    recordingFile?: File | Blob;
    debugPort?: number;
    pingParams?: {
        count: number;
        interval: number;
        maxLatency: number;
        notifyIf: number;
        url?: string;
    };
    onReady?: (api: IWebswingApi) => void;
    onStart?: () => void;
    onDisconnected?: () => void;
    onShutdown?: () => void;
    windowsListener?: {
        windowOpening(WebswingWindow: WebswingWindow): void;
        windowOpened(WebswingWindow: WebswingWindow): void;
        windowClosing(WebswingWindow: WebswingWindow, windowCloseEvent: IWindowCloseEvent): void;
        windowClosed(WebswingWindow: WebswingWindow): void;
        /** Called once after a canvas window is included in its first rendered frame. */
        windowFirstRendered?(WebswingWindow: WebswingWindow): void;
        windowModalBlockedChanged(WebswingWindow: WebswingWindow): void;
        windowUndocked(WebswingWindow: WebswingWindow): void;
        windowDocked(WebswingWindow: WebswingWindow): void;
    };
    filesListener?: {
        directTransferDownloadProgressAll(downloadsCount: number, loadedAll: number, totalAll: number): void;
        directTransferDownloadAllDone(): void;
        directTransferDownloadDone(fileName: string, downloadsCount?: number): void;
        directTransferDownloadFailed(reason: string, fileName: string): void;
        fileUploadProgressAll(loadedAll: number, totalAll: number): void;
        fileUploadDone(fileName: string): void;
        fileUploadFailed(isAbort: boolean, fileNames: string[], responseText?: string): void;
        handleError(msg: string): void;
    };
    actions?: {
        [key: string]: (event: IWebActionEvent) => void | String | Uint8Array | Promise<string | Uint8Array | void>;
    } | null;
    mapEscapeShortcutSequence?: Array<{
        shortcut: KeyShortcut;
        sequence: EscapeSequence;
    }>;
    mapKeyShortcut?: Array<{
        shortcut: KeyShortcut;
        mapping: KeyShortcut;
    }>;
};
export type IHtmlWindow = IInternalWindow;
export type HtmlOrCanvasWindow = IHtmlWindow | ICanvasWindow;
export type WebswingWindow = HtmlOrCanvasWindow;
export interface ICanvasWindow {
    readonly htmlWindow: false;
    readonly internal: false;
    id: string;
    tabId: string | null | undefined;
    ownerId: string | null | undefined;
    element: HTMLCanvasElement;
    winWidth: number;
    winHeight: number;
    name: string | null | undefined;
    title: string | null | undefined;
    classType: any;
    minimized: boolean | null | undefined;
    resizable: boolean;
    focused: boolean;
    state: number;
    dockMode: number;
    dockType: number;
    dockState: number | null | undefined;
    setLocation: (x: number, y: number) => void;
    setSize: (width: number, height: number) => void;
    setBounds: (x: number, y: number, width: number, height: number) => void;
    validatePositionAndSize: (x: number, y: number) => void;
    isModalBlocked: () => boolean;
    detach: () => HTMLCanvasElement | undefined;
    attach: (parent: Element, pos?: {
        x: number;
        y: number;
    } | undefined | null) => void;
    isRelocated: () => boolean;
    undock: () => void;
    dock: () => void;
    toggleDock: () => void;
    getDockMode: () => number;
    getDockType: () => number;
    getDockState: () => number | null | undefined;
    renderHere: () => void;
    setUndecorated: (undecorated: boolean) => void;
    maximize: () => void;
    close: () => void;
    requestFocus: () => void;
    restore: () => void;
    toFront: () => void;
    performAction: (options: IWebActionEvent) => void;
    handleActionEvent: (actionName?: string | null, data?: string | null, binaryData?: Uint8Array | null) => void;
    callAction: (options: IWebActionEvent) => Promise<IWebActionEvent>;
    handleActionCall: (event: IWebActionEvent) => void | String | Uint8Array | Promise<string | Uint8Array | void>;
    windowClosing: (windowCloseEvent: IWindowCloseEvent) => void;
    windowClosed: () => void;
}
export interface ITreeState {
    type: any;
    name?: string | undefined | null;
    ownerId?: string | undefined | null;
    posX?: number | undefined | null;
    posY?: number | undefined | null;
    absPosX?: number | undefined | null;
    absPosY?: number | undefined | null;
    width?: number | undefined | null;
    height?: number | undefined | null;
    zindex?: number | undefined | null;
    order?: number | undefined | null;
}
export interface IInternalWindow {
    readonly internal: true;
    id: string;
    rootId: string;
    htmlWindow: boolean;
    element: HTMLElement | null;
    wrapper: HTMLElement | null;
    name: string | null | undefined;
    treeState: ITreeState | null | undefined;
    performAction: (options: IWebActionEvent) => void;
    handleActionEvent: (actionName?: string | null, data?: string | null, binaryData?: Uint8Array | null) => void;
    callAction: (options: IWebActionEvent) => Promise<IWebActionEvent>;
    handleActionCall: (event: IWebActionEvent) => void | String | Uint8Array | Promise<string | Uint8Array | void>;
    windowClosing: (windowCloseEvent: IWindowCloseEvent) => void;
    windowClosed: () => void;
}
export interface IWindowCloseEvent {
    preventDefault: () => void;
    isDefaultPrevented: () => boolean;
}
export interface IInjectorApi {
    services: {
        dialog?: {
            content: IDialogs;
            [k: string]: any;
        };
        [name: string]: {
            [k: string]: any;
        } | undefined;
    };
}
export interface IDialogs {
    emptyMessage: IDialogContent | null;
    logingOut: IDialogContent | null;
    readyDialog: IDialogContent | null;
    initializingDialog: IDialogContent | null;
    initializingMirrorDialog: IDialogContent | null;
    initializingRecordingDialog: IDialogContent | null;
    startingDialog: IDialogContent | null;
    connectedWaitingDialog: IDialogContent | null;
    reconnectingDialog: IDialogContent | null;
    applicationBusyDialog: IDialogContent | null;
    undockWaitingDialog: IDialogContent | null;
    unauthorizedAccess: IDialogContent | null;
    configurationError: IDialogContent | null;
    applicationAlreadyRunning: IDialogContent | null;
    sessionStolenNotification: IDialogContent | null;
    disconnectedDialog: IDialogContent | null;
    disconnectedNetworkErrorDialog: IDialogContent | null;
    connectionErrorDialog: IDialogContent | null;
    tooManyClientsNotification: IDialogContent | null;
    tooManyClientsPerUserNotification: IDialogContent | null;
    noFreeSessionPoolNotification: IDialogContent | null;
    stoppedDialog: IDialogContent | null;
    undockedInstanceNotFound: IDialogContent | null;
    reconnectInstanceNotFound: IDialogContent | null;
    undockedInstanceDetached: IDialogContent | null;
    instanceDetached: IDialogContent | null;
    timedoutDialog: IDialogContent | null;
    timedoutDisconnectedDialog: IDialogContent | null;
    cookiesDisabledDialog: IDialogContent | null;
    popupsBlockedDialog: IDialogContent | null;
    continueOldSessionDialog: IDialogContent | null;
    longPollingWarningDialog: IDialogContent | null;
    inactivityTimeoutWarningDialog: IDialogContent | null;
    networkOfflineWarningDialog: IDialogContent | null;
    networkSlowWarningDialog: IDialogContent | null;
    touchSwitchModeMouseDialog: IDialogContent | null;
    touchSwitchModeTouchDialog: IDialogContent | null;
    dockingModalityOverlay: IDialogContent | null;
    sessionLockedOverlay: IDialogContent | null;
    sessionUnlockOverlay: IDialogContent | null;
    hiddenWindowsNotification: IDialogContent | null;
    popupBlockedNotification: IDialogContent | null;
    startupErrorDialog: IDialogContent | null;
    linkedViewFailedDialog: IDialogContent | null;
    cookiesErrorNotification: IDialogContent | null;
    sessionSelectionDialog: IDialogContent | null;
}
export interface IDialogContent {
    header?: string;
    content: string;
    buttons?: Array<IDialogButton | (() => IDialogButton | false)> | null | undefined;
    events?: {
        [K: string]: EventListenerOrEventListenerObject;
    };
    severity?: number;
    type?: 'visibility-overlay' | 'modality-overlay';
    focused?: boolean;
    autoReconnect?: boolean;
}
export interface IDialogButton {
    label: string;
    action: () => void;
}
export interface ComponentTreeElement {
    componentType?: (string | null);
    name?: (string | null);
    value?: (string | null);
    screenX?: (number | null);
    screenY?: (number | null);
    width?: (number | null);
    height?: (number | null);
    visibleScreenX?: (number | null);
    visibleScreenY?: (number | null);
    visibleWidth?: (number | null);
    visibleHeight?: (number | null);
    enabled?: (boolean | null);
    visible?: (boolean | null);
    components?: (ComponentTreeElement[] | null);
    hidden?: (boolean | null);
    selected?: (boolean | null);
    migrated?: (boolean | null);
    rowNumber?: (number | null);
    rownumber?: (number | null);
    columnHeader?: (string | null);
    columnheader?: (string | null);
    winId?: (string | null);
    parentPath?: ({
        name?: (string | null);
        type?: (string | null);
        childIndex?: (number | null);
        value?: (string | null);
        rowNumber?: (number | null);
        rownumber?: (number | null);
        columnHeader?: (string | null);
        columnheader?: (string | null);
    }[] | null);
    querySyntax?: (string | null);
}
export interface IEventsManager {
    performAction: (options: IWebActionEvent) => void;
}
export interface IWebActionEvent {
    actionName?: string;
    data?: string;
    binaryData?: Uint8Array;
    windowId?: string;
}
export interface WebswingFile extends File {
    relativePath?: string;
}
export interface EscapeSequence {
    /**
     * Maximum time to wait for the next key in the sequence
     */
    timeoutMs: number;
    /**
     * Mapping of sequence key code -> target shortcut
     * Example: { 83: { key: "S", modifiers: { ctrl: true } }, "Q": { keyCode: 81, modifiers: { ctrl: true } } }
     */
    mappings: Record<number, KeyShortcut>;
}
export interface KeyShortcut {
    /**
     * String key to be translated into a keycode based on char value.
     */
    key?: string;
    /**
     * Number key code that represents the shortcut key pressed.
     */
    keyCode?: number;
    /**
     * Modifiers to use for the shortcut.
     */
    modifiers: {
        alt: boolean;
        ctrl: boolean;
        meta: boolean;
        shift: boolean;
    };
}
export interface UndockInitData {
    popupRect: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    pageOffset: {
        screenX: number;
        clientX: number;
        screenY: number;
        clientY: number;
    };
    posX: number;
    posY: number;
    width: number;
    height: number;
    screenPosOverride: boolean;
    screenPosX: number | null;
    screenPosY: number | null;
    exactBounds: boolean;
}
