/// <reference types="powerapps-component-framework" />
import { IInputs, IOutputs } from "./generated/ManifestTypes";

export class BPhovertipControl implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private _input: HTMLInputElement;
    private _tooltip: HTMLSpanElement;
    private _value: string;
    private _notifyOutputChanged: () => void;
    private _container: HTMLDivElement;

    constructor() {
        // Empty
    }

    /**
     * 初始化控件
     */
    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
        this._notifyOutputChanged = notifyOutputChanged;
        this._container = container;
        this._value = context.parameters.invoiceComments.raw || '';

        // === 创建控件 DOM 结构 ===

        // 外层容器
        const wrapper = document.createElement('div');
        wrapper.className = 'invoice-comments-wrapper';

        // 文本输入框（Invoice Comments 字段值）
        this._input = document.createElement('input');
        this._input.type = 'text';
        this._input.className = 'invoice-comments-input';
        this._input.value = this._value;
        this._input.placeholder = '';
        this._input.addEventListener('input', this._onInputChange.bind(this));

        // ? 图标容器（深蓝色圆点 + 悬停提示）
        const iconWrapper = document.createElement('span');
        iconWrapper.className = 'help-icon-wrapper';
        iconWrapper.setAttribute('role', 'button');
        iconWrapper.setAttribute('tabindex', '0');
        iconWrapper.setAttribute('aria-label', '帮助提示');

        // ? 图标
        const icon = document.createElement('span');
        icon.className = 'help-icon-text';
        icon.textContent = '?';

        // 悬停提示文字
        this._tooltip = document.createElement('span');
        this._tooltip.className = 'tooltip-text';
        this._tooltip.textContent = context.parameters.tooltipText.raw || '【你今天开心吗?】';

        // 组装 DOM — 顺序: ? 图标(tooltip) → 文本框
        // "Invoice Comments" 标签由 D365 表单渲染
        iconWrapper.appendChild(icon);
        iconWrapper.appendChild(this._tooltip);
        wrapper.appendChild(iconWrapper);
        wrapper.appendChild(this._input);
        container.appendChild(wrapper);
    }

    /**
     * 属性变更时同步
     */
    public updateView(context: ComponentFramework.Context<IInputs>): void {
        const newValue = context.parameters.invoiceComments.raw || '';
        if (this._input.value !== newValue) {
            this._input.value = newValue;
        }
        this._value = newValue;
    }

    /**
     * 返回输出值
     */
    public getOutputs(): IOutputs {
        return {
            invoiceComments: this._value
        };
    }

    /**
     * 销毁控件
     */
    public destroy(): void {
        if (this._container) {
            this._container.innerHTML = '';
        }
    }

    /**
     * 输入框值变更
     */
    private _onInputChange(): void {
        this._value = this._input.value;
        this._notifyOutputChanged();
    }
}


// ============================================================
// 独立测试模式（非 PCF 环境自动启动）
// ============================================================
// 当 bundle.js 直接在浏览器中加载时（无 PCF 框架），
// 自动创建测试页面展示控件效果。
// ============================================================

/** 判断是否在浏览器环境中独立运行（非 PCF 测试工具） */
function isStandalone(): boolean {
    return typeof window !== 'undefined'
        && typeof document !== 'undefined'
        && !(window as any).ComponentFramework;
}

/** 创建独立测试页面 */
function createTestPage(): void {
    // 等待 DOM 就绪
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => buildTestPage());
    } else {
        buildTestPage();
    }
}

function buildTestPage(): void {
    // 清空 body
    document.body.innerHTML = '';
    document.body.style.cssText = `
        margin: 0;
        padding: 40px;
        font-family: "Segoe UI", Arial, sans-serif;
        background: #f5f5f5;
    `;

    // === 页面标题 ===
    const title = document.createElement('h2');
    title.textContent = 'BPHoverTip — 控件测试页面';
    title.style.cssText = `
        margin: 0 0 30px 0;
        color: #333;
        font-weight: 600;
        font-size: 20px;
    `;
    document.body.appendChild(title);

    // === 模拟 D365 表单区域 ===
    const formSection = document.createElement('div');
    formSection.style.cssText = `
        background: #fff;
        border: 1px solid #d0d0d0;
        border-radius: 4px;
        padding: 24px 20px;
        margin-bottom: 24px;
        max-width: 640px;
    `;

    // 表单标题
    const formTitle = document.createElement('div');
    formTitle.textContent = 'Invoice';
    formTitle.style.cssText = `
        font-size: 18px;
        font-weight: 600;
        color: #1a3a6b;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #e8e8e8;
    `;
    formSection.appendChild(formTitle);

    // 表单项容器（模拟 D365 字段行）
    const fieldRow = document.createElement('div');
    fieldRow.style.cssText = `
        display: flex;
        align-items: center;
        gap: 0;
    `;

    // Label（D365 渲染的字段标签）
    const label = document.createElement('label');
    label.textContent = 'Invoice Comments';
    label.setAttribute('for', 'invoice-comments-field');
    label.style.cssText = `
        font-size: 13px;
        font-weight: 600;
        color: #666;
        min-width: 140px;
        padding-right: 10px;
        white-space: nowrap;
        user-select: none;
    `;
    fieldRow.appendChild(label);

    // 控件容器 — BPhovertipControl 将渲染到这里
    const ctrlContainer = document.createElement('div');
    ctrlContainer.id = 'invoice-comments-control';
    ctrlContainer.style.cssText = `
        flex: 1;
        min-width: 0;
    `;
    fieldRow.appendChild(ctrlContainer);
    formSection.appendChild(fieldRow);
    document.body.appendChild(formSection);

    // === 运行控件 ===
    const tooltipText = '【你今天开心吗?】';
    runControl(ctrlContainer, tooltipText);

    // === 配置区域 ===
    const configSection = document.createElement('div');
    configSection.style.cssText = `
        background: #fff;
        border: 1px solid #d0d0d0;
        border-radius: 4px;
        padding: 20px;
        max-width: 640px;
    `;

    const configTitle = document.createElement('div');
    configTitle.textContent = '⚙️ 配置测试';
    configTitle.style.cssText = `
        font-size: 15px;
        font-weight: 600;
        color: #333;
        margin-bottom: 12px;
    `;
    configSection.appendChild(configTitle);

    // Tooltip 文字编辑
    const tooltipRow = document.createElement('div');
    tooltipRow.style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 12px;
    `;

    const tooltipLabel = document.createElement('label');
    tooltipLabel.textContent = '提示文字：';
    tooltipLabel.style.cssText = 'font-size: 13px; color: #555; white-space: nowrap;';
    tooltipRow.appendChild(tooltipLabel);

    const tooltipInput = document.createElement('input');
    tooltipInput.type = 'text';
    tooltipInput.value = tooltipText;
    tooltipInput.style.cssText = `
        flex: 1;
        padding: 6px 10px;
        border: 1px solid #a0a0a0;
        border-radius: 3px;
        font-size: 13px;
        outline: none;
    `;
    tooltipRow.appendChild(tooltipInput);

    const applyBtn = document.createElement('button');
    applyBtn.textContent = '应用';
    applyBtn.style.cssText = `
        padding: 6px 16px;
        background: #1a3a6b;
        color: #fff;
        border: none;
        border-radius: 3px;
        font-size: 13px;
        cursor: pointer;
    `;
    applyBtn.addEventListener('click', () => {
        const tooltipEl = ctrlContainer.querySelector('.tooltip-text') as HTMLSpanElement;
        if (tooltipEl) {
            tooltipEl.textContent = tooltipInput.value || '【你今天开心吗?】';
        }
    });
    tooltipRow.appendChild(applyBtn);
    configSection.appendChild(tooltipRow);

    // 字段值读取
    const valueRow = document.createElement('div');
    valueRow.style.cssText = `
        display: flex;
        align-items: center;
        gap: 10px;
    `;

    const valueLabel = document.createElement('label');
    valueLabel.textContent = '当前值：';
    valueLabel.style.cssText = 'font-size: 13px; color: #555; white-space: nowrap;';
    valueRow.appendChild(valueLabel);

    const valueDisplay = document.createElement('span');
    valueDisplay.id = 'current-value-display';
    valueDisplay.textContent = '(空)';
    valueDisplay.style.cssText = `
        flex: 1;
        font-size: 13px;
        color: #333;
        padding: 6px 10px;
        background: #f0f0f0;
        border-radius: 3px;
    `;
    valueRow.appendChild(valueDisplay);

    const readBtn = document.createElement('button');
    readBtn.textContent = '读取值';
    readBtn.style.cssText = `
        padding: 6px 16px;
        background: #555;
        color: #fff;
        border: none;
        border-radius: 3px;
        font-size: 13px;
        cursor: pointer;
    `;
    readBtn.addEventListener('click', () => {
        const inputEl = ctrlContainer.querySelector('input') as HTMLInputElement;
        if (inputEl) {
            valueDisplay.textContent = inputEl.value || '(空)';
        }
    });
    valueRow.appendChild(readBtn);
    configSection.appendChild(valueRow);

    document.body.appendChild(configSection);

    // === 测试说明 ===
    const infoBox = document.createElement('div');
    infoBox.style.cssText = `
        margin-top: 16px;
        max-width: 640px;
        padding: 12px 16px;
        background: #e8f4e8;
        border: 1px solid #b8d8b8;
        border-radius: 4px;
        font-size: 13px;
        color: #2a6a2a;
        line-height: 1.6;
    `;
    infoBox.innerHTML = `
        <strong>✅ 测试说明</strong><br>
        1. 布局顺序: <strong>Invoice Comments 标签 → ? 图标 → 文本框</strong>。<br>
        2. 鼠标悬停 <strong>深蓝色 ? 图标</strong>，提示文字从图标右侧弹出。<br>
        3. 可在配置区域修改提示文字，点击"应用"即可生效。<br>
        4. 在文本框输入内容，点击"读取值"可查看当前字段值。
    `;
    document.body.appendChild(infoBox);
}

/** 模拟 PCF 环境并运行控件 */
function runControl(container: HTMLElement, tooltipText: string): void {
    // 模拟 PCF Context
    const mockContext: any = {
        parameters: {
            invoiceComments: {
                raw: '',
                attributes: {}
            },
            tooltipText: {
                raw: tooltipText,
                attributes: {}
            }
        },
        mode: {
            allocatedHeight: 0,
            allocatedWidth: 0,
            isControlDisabled: false,
            isVisible: true,
            label: 'Invoice Comments',
            setLabel: () => {},
            setNotification: () => {},
            clearNotification: () => {},
            tracking: false,
            onBehalfOf: null,
            contextInfo: null,
            pageNumber: 1,
            totalPageNumber: 1,
            setComponentState: () => {},
            getNumPages: () => 1,
            setControlContent: () => {},
            setFullScreen: () => {},
            setFocus: () => {}
        },
        navigation: {},
        resources: {
            getResource: () => '',
            getString: () => '',
            getResourceString: () => '',
            getCombinedResource: () => ({})
        },
        formatting: {
            formatCurrency: () => '',
            formatDecimalPrecision: () => '',
            formatInteger: () => '',
            formatLanguage: () => '',
            formatDateLong: () => '',
            formatDateLongAbbreviated: () => '',
            formatDateYearMonth: () => '',
            formatDateShort: () => '',
            formatDateShortAbbreviated: () => '',
            formatDateYear: () => '',
            formatTime: () => '',
            formatDateYearMonthDay: () => '',
            getWeekOfYear: () => 0
        },
        client: {
            getClient: () => 'Browser',
            getFormFactor: () => 1,
            isOffline: () => false,
            getDevice: () => 'Desktop'
        },
        factory: {
            getPopupService: () => ({
                createPopup: () => {},
                deletePopup: () => {},
                openPanel: () => {},
                closePanel: () => {},
                setPanelWidth: () => {}
            }),
            requestAnimationFrame: (cb: () => void) => window.requestAnimationFrame(cb)
        },
        updated: () => false,
        tracks: [],
        setTrack: () => {},
        getTrack: () => false,
        usersettings: {
            isRTL: false,
            isAutoSaveEnabled: false,
            dateFormatInfo: {
                shortDatePattern: '',
                longDatePattern: '',
                shortTimePattern: '',
                longTimePattern: '',
                dateSeperator: '/',
                timeSeperator: ':'
            },
            numberFormatInfo: {
                decimalSeperator: '.',
                groupSeperator: ',',
                numberDecimalDigits: 2,
                currencyDecimalDigits: 2
            },
            languageId: 1033,
            securityValues: []
        },
        utils: {
            getEntityMetadata: () => Promise.resolve({}),
            getOptionSetMetadata: () => Promise.resolve([])
        },
        webapi: {
            createRecord: () => Promise.resolve({}),
            retrieveRecord: () => Promise.resolve({}),
            updateRecord: () => Promise.resolve({}),
            deleteRecord: () => Promise.resolve({})
        },
        device: {
            captureAudio: () => Promise.resolve({}),
            captureImage: () => Promise.resolve({}),
            captureVideo: () => Promise.resolve({}),
            getBarcodeValue: () => Promise.resolve(''),
            getCurrentPosition: () => Promise.resolve({}),
            pickFile: () => Promise.resolve([])
        },
        objectTypeInfo: [],
        entityTypeInfo: [],
        originalEntityTypeName: '',
        editContext: null,
        errorInfo: null,
        componentType: 1,
        controlTiming: null,
        dataset: {}
    };

    const control = new BPhovertipControl();
    control.init(mockContext as any, () => {}, {}, container as HTMLDivElement);
}

// 在独立模式下自动启动测试页面
if (isStandalone()) {
    createTestPage();
}
