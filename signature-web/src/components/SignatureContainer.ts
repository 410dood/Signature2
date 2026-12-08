import { CSSProperties, createElement, ReactElement, useCallback, useMemo, useRef, useState } from "react";
import { ActionValue, DynamicValue, EditableValue, ValueStatus } from "mendix";

import { Dimensions } from "./SizeContainer";
import { penOptions, Signature as SignatureCanvas } from "./Signature";

export interface SignatureContainerProps extends Dimensions {
    className: string;
    wrapperStyle?: CSSProperties;
    friendlyId: string;
    signatureMode: "draw" | "type";
    showModeToggle: boolean;
    showClearButton: boolean;
    showSaveButton: boolean;
    saveButtonCaption?: DynamicValue<string>;
    saveButtonCaptionDefault: string;
    onSaveAction?: ActionValue;
    saveButtonPlacement?: "toolbar" | "footer";
    cancelButtonCaption?: string;
    onCancelAction?: ActionValue;
    showHeader: boolean;
    headerText?: DynamicValue<string>;
    headerTextDefault: string;
    base64Attribute?: EditableValue<string>;
    hasSignatureAttribute?: DynamicValue<boolean>;
    showWatermark: boolean;
    watermarkAttribute?: EditableValue<string>;
    typeFontFamily: string;
    typeFontSize: number;
    typePlaceholder: string;
    showGrid: boolean;
    gridBorderColor: string;
    gridCellHeight: number;
    gridCellWidth: number;
    gridBorderWidth: number;
    penType: penOptions;
    penColor: string;
}

// Returns the raw base64 payload of a data URL (everything after "base64,"). If the input has
// no such prefix it is returned unchanged. The signature is stored as raw base64 so the On save
// action can decode it directly, without any prefix stripping.
function toRawBase64(dataUrl: string): string {
    const marker = "base64,";
    const index = dataUrl.indexOf(marker);
    return index >= 0 ? dataUrl.slice(index + marker.length) : dataUrl;
}

export function SignatureContainer(props: SignatureContainerProps): ReactElement {
    const {
        wrapperStyle,
        className,
        friendlyId,
        signatureMode,
        showModeToggle,
        showClearButton,
        showSaveButton,
        saveButtonCaption,
        saveButtonCaptionDefault,
        onSaveAction,
        saveButtonPlacement,
        cancelButtonCaption,
        onCancelAction,
        showHeader,
        headerText,
        headerTextDefault,
        base64Attribute,
        hasSignatureAttribute,
        showWatermark,
        watermarkAttribute,
        typeFontFamily,
        typeFontSize,
        typePlaceholder,
        penColor,
        penType,
        showGrid,
        gridBorderColor,
        gridBorderWidth,
        gridCellHeight,
        gridCellWidth,
        width,
        widthUnit,
        height,
        heightUnit
    } = props;

    // The Base64 attribute is the persistence target, so the widget is effectively read-only
    // whenever that attribute cannot be written: a non-editable/read-only data view, missing
    // write access, or the value not yet loaded. Deriving read-only from the attribute keeps the
    // drawing surface, controls and Save button honest about whether a signature can be stored
    // (Mendix surfaces Editability as EditableValue.readOnly, not as a top-level widget prop).
    const attributeWritable =
        !!base64Attribute && base64Attribute.status === ValueStatus.Available && !base64Attribute.readOnly;
    const isReadOnly = !attributeWritable;

    // The widget binds to the data-view context object. The On save action is the only
    // persistence path, so warn at design/run time if it is missing.
    const [blankSaveMessage, setBlankSaveMessage] = useState("");
    const alertMessage = useMemo(() => {
        if (!onSaveAction) {
            return `${friendlyId}: Configure an On save action so the signature can be persisted.`;
        }
        return "";
    }, [friendlyId, onSaveAction]);
    const clearBlankSaveMessage = useCallback((): void => setBlankSaveMessage(""), []);

    const watermarkText = useMemo(() => {
        if (!watermarkAttribute || watermarkAttribute.status !== ValueStatus.Available) {
            return "";
        }
        return watermarkAttribute.value ?? "";
    }, [watermarkAttribute]);

    const handleWatermarkChange = useCallback(
        (value: string): void => {
            if (
                !watermarkAttribute ||
                watermarkAttribute.status !== ValueStatus.Available ||
                watermarkAttribute.readOnly
            ) {
                return;
            }
            watermarkAttribute.setValue(value);
        },
        [watermarkAttribute]
    );

    const saveButtonCaptionText = useMemo(() => {
        if (!saveButtonCaption || saveButtonCaption.status !== ValueStatus.Available) {
            return saveButtonCaptionDefault;
        }
        return saveButtonCaption.value !== "" ? saveButtonCaption.value : saveButtonCaptionDefault;
    }, [saveButtonCaption, saveButtonCaptionDefault]);

    const headerTextValue = useMemo(() => {
        if (!headerText || headerText.status !== ValueStatus.Available) {
            return headerTextDefault;
        }
        return headerText.value !== "" ? headerText.value : headerTextDefault;
    }, [headerText, headerTextDefault]);

    const setBase64Value = useCallback(
        (value: string): boolean => {
            if (!base64Attribute || base64Attribute.status !== ValueStatus.Available || base64Attribute.readOnly) {
                return false;
            }
            base64Attribute.setValue(value);
            return true;
        },
        [base64Attribute]
    );

    const lastSignatureDataUrlRef = useRef<string | undefined>(undefined);

    const handleSignEnd = useCallback(
        (base64Uri?: string): void => {
            if (!base64Uri || isReadOnly) {
                return;
            }
            lastSignatureDataUrlRef.current = base64Uri;
            setBlankSaveMessage("");
            // Progressive update; a failed write here is surfaced on Save, not on every stroke.
            setBase64Value(toRawBase64(base64Uri));
        },
        [isReadOnly, setBase64Value]
    );

    const handleSave = useCallback(
        (base64Uri?: string): void => {
            // An empty pad (nothing drawn, cleared, or no typed text) must never be saved as a signature.
            // Do not fall back to the last stroke: after Clear or a mode switch it is stale.
            if (!base64Uri) {
                setBlankSaveMessage("Please draw or type your signature first.");
                return;
            }
            setBlankSaveMessage("");
            const dataUrl = base64Uri;
            const executeAction = (): void => {
                if (!isReadOnly && onSaveAction?.canExecute) {
                    onSaveAction.execute();
                }
            };
            if (dataUrl) {
                // The Base64 attribute is the only persistence carrier, so fail loudly (rather than
                // a silent no-op + "success") if it cannot be written.
                const written = setBase64Value(toRawBase64(dataUrl));
                if (!written) {
                    mx.ui.error(
                        `${friendlyId}: Could not store the signature in the Base64 attribute (it may be read-only or not yet available). The signature was not saved.`
                    );
                    return;
                }
                executeAction();
                return;
            }
            executeAction();
        },
        [friendlyId, isReadOnly, onSaveAction, setBase64Value]
    );

    // Cancel only runs its action: nothing is written to the attributes.
    const handleCancel = useCallback((): void => {
        if (onCancelAction?.canExecute) {
            onCancelAction.execute();
        }
    }, [onCancelAction]);

    const clearSignature =
        hasSignatureAttribute?.status === ValueStatus.Available ? hasSignatureAttribute.value === false : false;

    const shouldShowWatermark = showWatermark && !!watermarkAttribute;

    const shouldShowControls = !isReadOnly;

    return createElement(SignatureCanvas, {
        width,
        widthUnit,
        height,
        heightUnit,
        className,
        wrapperStyle,
        alertMessage,
        validationMessage: blankSaveMessage,
        onValidationClear: clearBlankSaveMessage,
        clearSignature,
        readOnly: isReadOnly,
        onSignEndAction: handleSignEnd,
        signatureMode,
        showModeToggle: shouldShowControls && showModeToggle,
        showClearButton: shouldShowControls && showClearButton,
        showSaveButton: shouldShowControls && showSaveButton,
        saveButtonCaption: saveButtonCaptionText,
        saveButtonCaptionDefault,
        onSave: handleSave,
        isSaveEnabled: !!onSaveAction?.canExecute && !isReadOnly,
        saveButtonPlacement,
        cancelButtonCaption,
        onCancel: onCancelAction?.canExecute ? handleCancel : undefined,
        showHeader,
        headerText: headerTextValue,
        showWatermark: shouldShowWatermark,
        watermarkText,
        onWatermarkChange: handleWatermarkChange,
        isWatermarkReadOnly: isReadOnly || !!watermarkAttribute?.readOnly,
        typeFontFamily,
        typeFontSize,
        typePlaceholder,
        penColor,
        penType,
        showGrid,
        gridBorderColor,
        gridBorderWidth,
        gridCellHeight,
        gridCellWidth
    });
}
