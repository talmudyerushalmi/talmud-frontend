import React, { FC } from 'react';
import { Box, Card, Typography, Divider, Paper } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ISearchResult } from '../../store/reducers/searchReducer';
import { hebrewMap } from '../../inc/utils';
import { formatNumericId } from '../shared/ChooseMishna/NavigationDropdownStyles';
import { getTractate, getChapter, getMishna, formatTractateNameEn } from '../../inc/mishnaUtils';
import { useIsHebrew } from '../shared/ChooseMishna/navigationTypes';
import {
  formatSplitPartName,
  formatUnifiedName,
} from '../../inc/halachaOverrideDisplay';
import NosachView from '../MishnaView/NosachView';
import { ShowEditType } from '../../store/reducers/mishnaViewReducer';
import { iTractate } from '../../types/types';

interface SearchResultsProps {
  isLoading: boolean;
  searchResults: ISearchResult[];
  queryText: string;
  allTractates: iTractate[];
}

const SearchResults: FC<SearchResultsProps> = ({ isLoading, searchResults, queryText, allTractates }) => {
  const { t } = useTranslation();
  const isHebrew = useIsHebrew();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <Paper
        elevation={1}
        sx={{
          p: 2,
          width: '100%',
          textAlign: 'center',
          borderRadius: 1,
        }}>
        <Typography variant="subtitle2">{t('Searching...')}</Typography>
      </Paper>
    );
  }

  return (
    <Box display="flex" gap={1.5} flexDirection="column" alignItems="center" mb={4}>
      {searchResults.length === 0 && !queryText && (
        <Paper
          elevation={1}
          sx={{
            p: 2,
            width: '100%',
            textAlign: 'center',
            borderRadius: 1,
          }}>
          <Typography variant="subtitle2">{t('Enter search terms to begin')}</Typography>
        </Paper>
      )}

      {searchResults.length === 0 && (
        <Paper
          elevation={1}
          sx={{
            p: 2,
            width: '100%',
            textAlign: 'center',
            borderRadius: 1,
          }}>
          <Typography variant="subtitle2">
            {t('No results found for')} {queryText}
          </Typography>
          <Typography variant="caption" sx={{ mt: 0.5, display: 'block' }}>
            {t('Try searching for different words')}
          </Typography>
        </Paper>
      )}

      {searchResults.map((result, index) => {
        const tractate = getTractate(result);
        const chapter = getChapter(result);
        const mishna = getMishna(result);
        const tractateInfo = allTractates.find((item) => item.id === tractate);
        const tractateTitle = isHebrew
          ? (tractateInfo?.title_heb || tractate)
          : formatTractateNameEn(tractate);
        const chapterLabel = isHebrew
          ? (hebrewMap.get(chapter) ?? chapter)
          : formatNumericId(chapter);

        // Resolve the halacha's "real" label using the same override info the chapter
        // chooser uses. For splits we rely on `result.part` (stamped by the BE in
        // `decorateSearchResults`); for unifies we look up `unifiedWithAll` on the nav
        // entry — `getAllTractates` already runs through `overlayTractateNavList`.
        // English uses the same numeric labels as the navigation dropdowns.
        let halachaLabel: string;
        if (result.part) {
          halachaLabel = isHebrew
            ? formatSplitPartName(mishna, result.part)
            : `${formatNumericId(mishna)}-${result.part}`;
        } else {
          const chapterInfo = tractateInfo?.chapters.find((c) => c.id === chapter);
          const mishnaInfo = chapterInfo?.mishnaiot.find((m) => m.mishna === mishna);
          const unified = mishnaInfo?.unifiedWithAll;
          if (unified && unified.length >= 2) {
            halachaLabel = isHebrew
              ? formatUnifiedName(unified)
              : unified.map(formatNumericId).join('-');
          } else {
            halachaLabel = isHebrew
              ? (hebrewMap.get(mishna) ?? mishna)
              : formatNumericId(mishna);
          }
        }

        return (
          <Card
            key={index}
            sx={{
              width: '100%',
              p: 2,
              cursor: 'pointer',
              borderRadius: 1,
              boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.08)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              background: 'white',
              '&:hover': {
                transform: 'scale(1.005)',
                boxShadow: '0px 3px 10px rgba(0, 0, 0, 0.12)',
              },
              position: 'relative',
              overflow: 'visible',
            }}
            onClick={() => {
              // Part 1 is the default — drop the query param for a clean URL. Higher
              // parts are appended so split-halacha matches land on the correct mini.
              const qs = result.part && result.part > 1 ? `?part=${result.part}` : '';
              navigate(`/talmud/${tractate}/${chapter}/${mishna}${qs}`);
            }}>
            <Box
              sx={{
                position: 'absolute',
                top: 5,
                right: -10,
                bgcolor: 'primary.main',
                color: 'white',
                width: 24,
                height: 24,
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '0.75rem',
                boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.2)',
              }}>
              {index + 1}
            </Box>

            <Box sx={{ mb: 1 }}>
              <Typography
                sx={{
                  fontSize: 16,
                  fontWeight: 'bold',
                }}>
                {tractateTitle}, {chapterLabel}, {halachaLabel}
              </Typography>
              <Divider sx={{ my: 1 }} />
            </Box>

            {result.nosach && (
              <Box
                sx={{
                  fontSize: 15,
                  lineHeight: 1.6,
                  direction: 'rtl',
                  p: 0.75,
                  borderRadius: 1,
                  bgcolor: 'rgba(0, 0, 0, 0.02)',
                }}>
                <NosachView
                  subline={{
                    nosach: result.nosach,
                    text: result.nosach.blocks[0].text,
                    index: result.sublineIndex,
                    synopsis: [],
                  }}
                  showEditType={ShowEditType.COMBINED}
                  showPunctuation={true}
                />
              </Box>
            )}
          </Card>
        );
      })}
    </Box>
  );
};

export default SearchResults;
