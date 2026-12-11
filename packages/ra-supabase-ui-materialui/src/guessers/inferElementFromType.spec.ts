import type { InferredTypeMap } from 'ra-core';
import type { OpenAPIV2 } from 'openapi-types';
import { inferElementFromType } from './inferElementFromType';

const types: InferredTypeMap = {
    string: { component: () => null },
    number: { component: () => null },
    reference: { component: () => null },
};

const schema = {
    definitions: {
        companies: {
            properties: {
                id: { type: 'integer', format: 'bigint' },
                name: { type: 'string', format: 'character varying' },
            },
        },
    },
} as unknown as OpenAPIV2.Document;

describe('inferElementFromType', () => {
    it('should infer a reference for a foreign key', () => {
        const element = inferElementFromType({
            name: 'company_id',
            type: 'integer',
            description:
                "Note:\nThis is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>",
            types,
            schema,
        });
        expect(element.type).toBe(types.reference);
        expect(element.getProps()).toEqual({
            source: 'company_id',
            reference: 'companies',
        });
    });

    it('should infer a reference for a foreign key with a column comment', () => {
        const element = inferElementFromType({
            name: 'company_id',
            type: 'integer',
            description:
                "The `company` of the contact\n\nNote:\nThis is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>",
            types,
            schema,
        });
        expect(element.type).toBe(types.reference);
        expect(element.getProps()).toEqual({
            source: 'company_id',
            reference: 'companies',
        });
    });

    it('should infer a reference for a foreign key that is also a primary key', () => {
        const element = inferElementFromType({
            name: 'company_id',
            type: 'integer',
            description:
                "Note:\nThis is a Primary Key.<pk/>\nThis is a Foreign Key to `companies.id`.<fk table='companies' column='id'/>",
            types,
            schema,
        });
        expect(element.type).toBe(types.reference);
        expect(element.getProps()).toEqual({
            source: 'company_id',
            reference: 'companies',
        });
    });

    it('should not infer a reference for a column comment mentioning a foreign key', () => {
        const element = inferElementFromType({
            name: 'notes',
            type: 'string',
            description: 'This is a Foreign Key to `companies.id` in v1',
            types,
            schema,
        });
        expect(element.type).toBe(types.string);
    });
});
