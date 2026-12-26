import { beforeAll, describe, expect, it } from 'vitest';

import { defaultHelpers as helpers, entitiesServerSamples, entityCustomId, entityStringId, result } from 'generator-jhipster/testing';

import { crossPackageReactiveEntity, entityWithBagRelationship, entityWithCriteriaAndDto, entityWithEnum } from '../../test/entities.js';

// Regression guard: the Kotlin blueprint must never generate Java files.
const expectNoJavaFiles = () => {
    const javaFiles = Object.keys(result.getStateSnapshot()).filter(file => file.endsWith('.java'));
    expect(javaFiles).toEqual([]);
};

describe('SubGenerator kotlin of kotlin JHipster blueprint', () => {
    describe('run', () => {
        beforeAll(async function () {
            await helpers
                .run('jhipster:spring-boot')
                .withJHipsterConfig({}, [...entitiesServerSamples, entityWithCriteriaAndDto, entityWithEnum, entityWithBagRelationship])
                .withOptions({
                    ignoreNeedlesError: true,
                    blueprints: 'kotlin',
                })
                .withJHipsterGenerators()
                .withLookups({ packagePaths: [process.cwd()], lookups: ['generators', 'generators/*/generators'] })
                .withMockedGenerators(['jhipster-kotlin:ktlint']);
        });

        it('should succeed', () => {
            expect(result.getStateSnapshot()).toMatchSnapshot();
        });

        it('should not generate any .java files', () => {
            expectNoJavaFiles();
        });
    });

    describe('cross-package reactive entities', () => {
        beforeAll(async function () {
            await helpers
                .run('jhipster:spring-boot')
                .withJHipsterConfig(
                    {
                        reactive: true,
                    },
                    [entityCustomId, crossPackageReactiveEntity],
                )
                .withOptions({
                    ignoreNeedlesError: true,
                    blueprints: 'kotlin',
                    skipKtlintFormat: true,
                })
                .withJHipsterGenerators()
                .withLookups({ packagePaths: [process.cwd()], lookups: ['generators', 'generators/*/generators'] })
                .withMockedGenerators(['jhipster-kotlin:ktlint', 'jhipster-kotlin:detekt', 'jhipster:client', 'jhipster:languages']);
        });

        it('should succeed', () => {
            expect(result.getStateSnapshot()).toMatchSnapshot();
        });

        it('should not generate any .java files', () => {
            expectNoJavaFiles();
        });
    });

    describe('entityStringId coverage', () => {
        beforeAll(async function () {
            await helpers
                .run('jhipster:spring-boot')
                .withJHipsterConfig({}, [entityStringId])
                .withOptions({
                    ignoreNeedlesError: true,
                    blueprints: 'kotlin',
                    skipKtlintFormat: true,
                })
                .withJHipsterGenerators()
                .withLookups({ packagePaths: [process.cwd()], lookups: ['generators', 'generators/*/generators'] })
                .withMockedGenerators(['jhipster-kotlin:ktlint', 'jhipster-kotlin:detekt', 'jhipster:client', 'jhipster:languages']);
        });

        it('should succeed', () => {
            expect(result.getStateSnapshot()).toMatchSnapshot();
        });

        it('should not generate any .java files', () => {
            expectNoJavaFiles();
        });
    });
    describe.each(['postgresql', 'mysql'])('blob fields with %s', prodDatabaseType => {
        beforeAll(async function () {
            await helpers
                .run('jhipster:spring-boot')
                .withJHipsterConfig({ prodDatabaseType }, [
                    {
                        name: 'Note',
                        changelogDate: '20250101000000',
                        fields: [
                            { fieldName: 'text', fieldType: 'byte[]', fieldTypeBlobContent: 'text' },
                            { fieldName: 'data', fieldType: 'byte[]', fieldTypeBlobContent: 'any' },
                        ],
                    },
                ])
                .withOptions({
                    ignoreNeedlesError: true,
                    blueprints: 'kotlin',
                    skipKtlintFormat: true,
                })
                .withJHipsterGenerators()
                .withLookups({ packagePaths: [process.cwd()], lookups: ['generators', 'generators/*/generators'] })
                .withMockedGenerators(['jhipster-kotlin:ktlint', 'jhipster-kotlin:detekt', 'jhipster:client', 'jhipster:languages']);
        });

        it('should map the blob fields', () => {
            expect(result.getSnapshot('**/domain/Note.kt')).toMatchSnapshot();
        });

        it('should not generate any .java files', () => {
            expectNoJavaFiles();
        });
    });

    describe('Angular microfrontend', () => {
        beforeAll(async function () {
            await helpers
                .run('jhipster:server')
                .withJHipsterConfig({
                    applicationType: 'gateway',
                    clientFramework: 'angular',
                    microfrontends: [{ baseName: 'blog' }],
                    serviceDiscoveryType: 'eureka',
                })
                .withOptions({
                    ignoreNeedlesError: true,
                    blueprints: 'kotlin',
                    skipKtlintFormat: true,
                })
                .withJHipsterGenerators()
                .withLookups({ packagePaths: [process.cwd()], lookups: ['generators', 'generators/*/generators'] })
                .withMockedGenerators(['jhipster-kotlin:ktlint', 'jhipster-kotlin:detekt', 'jhipster:languages']);
        });

        it('should pin the native federation orchestrator', () => {
            result.assertJsonFileContent('package.json', {
                overrides: { '@softarc/native-federation-orchestrator': '4.7.0' },
            });
        });
    });
});
