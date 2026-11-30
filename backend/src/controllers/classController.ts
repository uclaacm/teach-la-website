import { Request, Response } from 'express';
import { Class } from '../models/Class';
import { User } from '../models/User.js';

export async function getClasses(request: Request, response: Response)
{
    try {
        const classes = await Class.find({});
        response.json(classes);
    } catch (error) {
        response.status(500).json({error})
    }
}

export async function createClass(request: Request, response: Response) {
    try {
        const { members: memberLookupsRaw = [], ...rest } = request.body;
        const memberLookups = [...new Set(
            (memberLookupsRaw as string[]).filter((lookup) => Boolean(lookup))
        )];

        const foundUsers = await User.find({
            emailLookup: { $in: memberLookups }
        });

        if (foundUsers.length !== memberLookups.length) {
            return response.status(404).json({error: "One or more member emails do not exist in the database"});
        }

        const memberIds = foundUsers.map(user => user.id);

        const classData = {
            ...rest,
            members: memberIds
        }

        const newClass = await Class.create(classData);
        response.status(201).json(newClass);
    } catch (error) {
        response.status(500).json({error});
    }
}
