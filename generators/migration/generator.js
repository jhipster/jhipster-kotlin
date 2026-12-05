import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';

export default class extends BaseApplicationGenerator {
    get [BaseApplicationGenerator.POST_PREPARING]() {
        return this.asPostPreparingTaskGroup({
            updateCypress({ application }) {
                // generator-jhipster 9.4.0 generates Cypress 16.0.0, which crashes on Chrome 158 (cypress-io/cypress#35195).
                // Remove when the blueprint moves to a generator-jhipster release with Cypress 16.3.0 or later.
                if (application.nodeDependencies?.cypress === '16.0.0') {
                    application.nodeDependencies.cypress = '16.3.0';
                }
            },
        });
    }

    get [BaseApplicationGenerator.POST_WRITING]() {
        return this.asPostWritingTaskGroup({
            removeScripts({ application }) {
                if (application.applicationTypeGateway || application.gatewayServerPort) {
                    // Readiness port is not correctly exposed in gateways
                    // Don't wait for readiness state
                    const scriptsStorage = this.packageJson.createStorage('scripts');
                    scriptsStorage.delete('pree2e:headless');
                }
            },
        });
    }

    delayTask(method) {
        this.queueTask({
            method,
            taskName: `${this.runningState.methodName}(delayed)`,
            queueName: this.runningState.queueName,
        });
    }
}
