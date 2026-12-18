import { asyncHandler } from '../utils/asyncHandler.js';
import * as itineraryService from '../services/itinerary.js';

export const listItineraries = asyncHandler(async (req, res) => {
  const itineraries = await itineraryService.listUserItineraries(req.user.id);
  res.json({ itineraries });
});

export const createItinerary = asyncHandler(async (req, res) => {
  const itinerary = await itineraryService.createItinerary(req.user.id, req.body);
  res.status(201).json({ itinerary });
});

export const getItinerary = asyncHandler(async (req, res) => {
  const itinerary = await itineraryService.getItineraryById(req.user.id, req.params.id);
  res.json({ itinerary });
});

export const deleteItinerary = asyncHandler(async (req, res) => {
  await itineraryService.deleteItinerary(req.user.id, req.params.id);
  res.status(204).send();
});

export const addItem = asyncHandler(async (req, res) => {
  const item = await itineraryService.addItineraryItem(req.user.id, req.params.id, req.body);
  res.status(201).json({ item });
});

export const updateItem = asyncHandler(async (req, res) => {
  const item = await itineraryService.updateItineraryItem(
    req.user.id,
    req.params.id,
    req.params.itemId,
    req.body
  );
  res.json({ item });
});

export const deleteItem = asyncHandler(async (req, res) => {
  await itineraryService.deleteItineraryItem(req.user.id, req.params.id, req.params.itemId);
  res.status(204).send();
});
