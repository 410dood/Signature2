import { shallow, ShallowWrapper } from "enzyme";
import { createElement } from "react";

import { Signature, SignatureProps } from "../Signature";
import "jest-canvas-mock";

describe("Signature", () => {
    const renderCanvas = (props: SignatureProps): ShallowWrapper<SignatureProps, any> =>
        shallow(createElement(Signature, props));

    const defaultProps: SignatureProps = {
        heightUnit: "percentageOfWidth",
        height: 50,
        widthUnit: "percentage",
        width: 100,
        className: "custom-class",
        gridCellWidth: 50,
        gridCellHeight: 50,
        gridBorderColor: "#777",
        gridBorderWidth: 1,
        penType: "fountain",
        penColor: "#000",
        showGrid: true,
        alertMessage: "",
        readOnly: false,
        signatureMode: "draw",
        showModeToggle: false,
        showClearButton: false,
        showSaveButton: false,
        showHeader: false,
        showWatermark: false,
        typeFontFamily: "cursive",
        typeFontSize: 32,
        typePlaceholder: "Type your name",
        clearSignature: false,
        wrapperStyle: {}
    };

    it("renders the structure correctly", () => {
        const canvas = renderCanvas(defaultProps);

        expect(canvas).toMatchSnapshot();
    });

    it("keeps Save in the toolbar by default", () => {
        const canvas = renderCanvas({ ...defaultProps, showSaveButton: true, isSaveEnabled: true });

        expect(canvas.find(".widget-signature-controls .widget-signature-save")).toHaveLength(1);
        expect(canvas.find(".widget-signature-footer")).toHaveLength(0);
    });

    it("renders Save and Cancel in a footer row when placement is footer", () => {
        const onSave = jest.fn();
        const onCancel = jest.fn();
        const canvas = renderCanvas({
            ...defaultProps,
            showClearButton: true,
            showSaveButton: true,
            isSaveEnabled: true,
            saveButtonPlacement: "footer",
            saveButtonCaption: "Sign",
            onSave,
            onCancel
        });

        expect(canvas.find(".widget-signature-save")).toHaveLength(0);
        expect(canvas.find(".widget-signature-controls .widget-signature-clear")).toHaveLength(1);
        const footer = canvas.find(".widget-signature-footer");
        expect(footer).toHaveLength(1);
        expect(canvas.children().last().hasClass("widget-signature-footer")).toBe(true);
        const buttons = footer.find("button");
        expect(buttons).toHaveLength(2);
        expect(buttons.at(0).hasClass("widget-signature-footer-cancel")).toBe(true);
        expect(buttons.at(0).text()).toBe("Cancel");
        expect(buttons.at(1).hasClass("btn-primary")).toBe(true);
        expect(buttons.at(1).hasClass("widget-signature-footer-save--empty")).toBe(true);
        expect(buttons.at(1).text()).toBe("Sign");

        buttons.at(0).simulate("click");
        expect(onCancel).toHaveBeenCalledTimes(1);
        expect(onSave).not.toHaveBeenCalled();

        // Nothing drawn: Save still reports "blank" (undefined), as the toolbar button does.
        buttons.at(1).simulate("click");
        expect(onSave).toHaveBeenCalledWith(undefined);
    });

    it("renders no Cancel without an action and no footer when read-only", () => {
        const props: SignatureProps = {
            ...defaultProps,
            showSaveButton: true,
            isSaveEnabled: true,
            saveButtonPlacement: "footer"
        };

        expect(renderCanvas(props).find(".widget-signature-footer button")).toHaveLength(1);
        expect(renderCanvas({ ...props, readOnly: true }).find(".widget-signature-footer")).toHaveLength(0);
    });

    it("renders the signature pad with options", () => {
        const canvas = renderCanvas(defaultProps);
        canvas.setProps({
            clearSignature: true,
            readOnly: true
        });
        const canvasInstance: any = canvas.instance();
        canvasInstance.canvasNode = document.createElement("canvas");
        const signaturePadOptions = jest.spyOn(canvasInstance, "signaturePadOptions");
        canvasInstance.componentDidMount();
        expect(signaturePadOptions).toHaveBeenCalled();
    });
});
