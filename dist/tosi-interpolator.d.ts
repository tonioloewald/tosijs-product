import { Component, type ComponentAttrs } from "tosijs";
export declare class TosiInterpolator extends Component {
    static preferredTagName: string;
    static shadowStyleSpec: {
        ":host": {
            display: string;
        };
    };
    setScrollProgress(progress: number): void;
}
export declare class TosiWaypoint extends Component {
    static preferredTagName: string;
    static initAttributes: {
        progress: number;
    };
    static shadowStyleSpec: {
        ":host": {
            display: string;
        };
    };
    content: null;
}
export declare const tosiInterpolator: import("tosijs").ElementCreator<TosiInterpolator>;
export declare const tosiWaypoint: import("tosijs").ElementCreator<TosiWaypoint>;
export interface TosiWaypoint extends ComponentAttrs<typeof TosiWaypoint.initAttributes> {
}
