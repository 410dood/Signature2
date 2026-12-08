import { ReactElement } from "react";

import { SignatureContainer } from "./components/SignatureContainer";
import { SignatureContainerProps } from "../typings/SignatureProps";

export function SignatureWeb(props: SignatureContainerProps): ReactElement {
    return (
        <SignatureContainer
            className={props.class}
            wrapperStyle={props.style}
            hasSignatureAttribute={props.hasSignatureAttribute}
            friendlyId={props.name}
            signatureMode={props.signatureMode}
            showModeToggle={props.showModeToggle}
            showClearButton={props.showClearButton}
            showSaveButton={props.showSaveButton}
            saveButtonCaption={props.saveButtonCaption}
            saveButtonCaptionDefault={props.saveButtonCaptionDefault}
            onSaveAction={props.onSaveAction}
            saveButtonPlacement={props.saveButtonPlacement}
            cancelButtonCaption={props.cancelButtonCaption}
            onCancelAction={props.onCancelAction}
            showHeader={props.showHeader}
            headerText={props.headerText}
            headerTextDefault={props.headerTextDefault}
            base64Attribute={props.base64Attribute}
            showWatermark={props.showWatermark}
            watermarkAttribute={props.watermarkAttribute}
            typeFontFamily={props.typeFontFamily}
            typeFontSize={props.typeFontSize}
            typePlaceholder={props.typePlaceholder}
            width={props.width}
            widthUnit={props.widthUnit}
            height={props.height}
            heightUnit={props.heightUnit}
            showGrid={props.showGrid}
            gridBorderColor={props.gridBorderColor}
            gridBorderWidth={props.gridBorderWidth}
            gridCellHeight={props.gridCellHeight}
            gridCellWidth={props.gridCellWidth}
            penColor={props.penColor}
            penType={props.penType}
        />
    );
}
