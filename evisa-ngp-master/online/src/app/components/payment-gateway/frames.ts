export class CkoFrames {
    // tslint:disable-next-line: variable-name
    Frames: any;
    config: any;

    constructor(config: any) {
        const myWindowObject = window as any;
        this.Frames = myWindowObject.Frames as any;
        this.config = config;
    }

    /**
     * This method will initialize the checkout frames
     */
    init() {
        // remove event handlers to avoid event duplication
        this.Frames.removeAllEventHandlers(this.Frames.Events.CARD_SUBMITTED);
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.CARD_TOKENIZATION_FAILED
        );
        this.Frames.removeAllEventHandlers(this.Frames.Events.CARD_TOKENIZED);
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.CARD_VALIDATION_CHANGED
        );
        this.Frames.removeAllEventHandlers(this.Frames.Events.FRAME_ACTIVATED);
        this.Frames.removeAllEventHandlers(this.Frames.Events.FRAME_BLUR);
        this.Frames.removeAllEventHandlers(this.Frames.Events.FRAME_FOCUS);
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.FRAME_VALIDATION_CHANGED
        );
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.PAYMENT_METHOD_CHANGED
        );
        this.Frames.removeAllEventHandlers(this.Frames.Events.READY);
        this.Frames.init(this.config);
    }

    /** This method will refresh the card */
    refresh() {
        // remove event handlers to avoid event duplication
        this.Frames.removeAllEventHandlers(this.Frames.Events.CARD_SUBMITTED);
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.CARD_TOKENIZATION_FAILED
        );
        this.Frames.removeAllEventHandlers(this.Frames.Events.CARD_TOKENIZED);
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.CARD_VALIDATION_CHANGED
        );
        this.Frames.removeAllEventHandlers(this.Frames.Events.FRAME_ACTIVATED);
        this.Frames.removeAllEventHandlers(this.Frames.Events.FRAME_BLUR);
        this.Frames.removeAllEventHandlers(this.Frames.Events.FRAME_FOCUS);
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.FRAME_VALIDATION_CHANGED
        );
        this.Frames.removeAllEventHandlers(
            this.Frames.Events.PAYMENT_METHOD_CHANGED
        );
        this.Frames.removeAllEventHandlers(this.Frames.Events.READY);
        this.Frames.init(this.config);
    }

    /**
     * frames getter function
     */
    getFrames() {
        return this.Frames;
    }

    /**
     * This method will submit card and return the result
     */
    async getTokenisedCard() {
        return this.Frames.submitCard();
    }
}
