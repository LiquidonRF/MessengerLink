import { LoggerService } from "@nestjs/common";
import { withTimeout } from "../utils/with-timeout.js";

export interface ShutdownStep {
    name: string;
    stop: () => Promise<void> | void;
}

const MIN_STEP_TIMEOUT_MS = 1_000;

export class ShutdownManager {
    private readonly steps: ShutdownStep[] = [];
    private  running?: Promise<void>;

    constructor(
        private readonly timeoutMs: number,
        private readonly logger: LoggerService,
        private readonly minStepTimeout: number = MIN_STEP_TIMEOUT_MS
    ) {}

    register(name: string, stop: () => Promise<void> | void) {
        this.steps.push({ name, stop });
    }

    async shutdown(): Promise<void> {
        this.running ??= this.run();

        return this.running;
    }

    private async run(): Promise<void> {
        const startedAt = Date.now();
        const deadline = startedAt + this.timeoutMs;

        this.logger.log(`Stop application: steps ${this.steps.length}, step timeout ${this.timeoutMs}ms`);
        for(const step of this.steps) {
            const stepStartedAt = Date.now();
            const remaining = deadline - startedAt;

            if (remaining <= 0) {
                this.logger.warn(
                    `Timeout exeeded: step "${step.name}" get minimal window ${this.minStepTimeout}ms`
                )
            }

            const window = Math.max(remaining, this.minStepTimeout);

            try {
                const timedOut = await withTimeout(Promise.resolve(step.stop()), window);

                if (timedOut) {
                    this.logger.warn(`Step ${step.name} not executed in ${window}`);
                } else {
                    this.logger.log(
                        `Shutted down: ${step.name} (${Date.now() - stepStartedAt}ms, remain ${Math.max(0, deadline - Date.now())}ms)`
                    )
                }
            } catch (error) {
                const fail = error instanceof Error ? error : new Error(String(error));
                this.logger.error(`Error on shutdown step "${step.name}": ${fail.message}`, fail.stack);
            }
        }

        this.logger.log(`Shutdown ended in ${Date.now() - startedAt}ms`);
    }
}