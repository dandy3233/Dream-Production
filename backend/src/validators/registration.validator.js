import { body } from 'express-validator';

export const createRegistrationValidator = [
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('gender').trim().notEmpty().withMessage('Gender is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('email').trim().isEmail().withMessage('Valid email address is required'),
  body('courseId').trim().notEmpty().withMessage('Course selection is required'),
  body('shift').trim().notEmpty().withMessage('Shift selection is required'),
  body('emergencyName').trim().notEmpty().withMessage('Emergency contact name is required'),
  body('emergencyRelation').trim().notEmpty().withMessage('Emergency relation is required'),
  body('emergencyPhone').trim().notEmpty().withMessage('Emergency phone is required'),
];
