import { Box, Button, IconButton, InputAdornment, Paper, TextField } from '@mui/material';
import { FC, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { objectToBase64 } from '../../../inc/objectToBase64';
import { useAppSelector } from '../../../app/hooks';
import { getTractate } from '../../../inc/mishnaUtils';
import { useIsHebrew } from './navigationTypes';

interface IProps {}

const SearchBar: FC<IProps> = () => {
  const { t } = useTranslation();
  const isHebrew = useIsHebrew();
  const currentMishna = useAppSelector((state) => state.navigation?.currentMishna);
  const tractate = currentMishna ? getTractate(currentMishna) : null;
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState<string>('');
  const goToSearch = (scope: string | null) => {
    const text = searchValue.trim();
    if (!text) return;
    navigate(`/search?query=${objectToBase64({ text, tractate: scope })}`);
  };

  return (
    <Box
      dir={isHebrew ? 'rtl' : 'ltr'}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        width: '100%',
        flexWrap: { xs: 'wrap', sm: 'nowrap' },
        mb: 4,
        '@media print': {
          display: 'none',
        },
      }}>
      <Paper
        component="form"
        className="search-bar-form"
        onSubmit={(e) => {
          e.preventDefault();
          goToSearch(tractate);
        }}
        sx={{
          p: '2px 4px',
          display: 'flex',
          alignItems: 'center',
          flex: { sm: '1 1 auto' },
          width: { xs: '100%', sm: 'auto' },
          maxWidth: { sm: 450 },
          minWidth: 0,
          boxShadow: 'none',
          mb: 0,
        }}>
        <Box
          dir={isHebrew ? 'rtl' : 'ltr'}
          sx={{
            flex: 1,
            // Isolate from global RTL context for English
            ...(!isHebrew && {
              '& *': { direction: 'ltr' },
            }),
          }}>
          <TextField
            fullWidth
            value={searchValue}
            sx={{
              '& .MuiInputBase-root': { p: 0 },
              '& .MuiInputBase-input': {
                textAlign: isHebrew ? 'left' : 'right',
              },
              ...(!isHebrew && {
                '& .MuiInputLabel-root': {
                  left: 'unset',
                  right: '30px',
                  transformOrigin: 'top right',
                },
                '& .MuiOutlinedInput-notchedOutline legend': {
                  marginLeft: 'auto',
                },
              }),
            }}
            label={t('Free search in the tractate')}
            size="small"
            onChange={(e) => setSearchValue(e.target.value)}
            InputLabelProps={{
              shrink: searchValue ? true : false,
            }}
            InputProps={{
              ...(isHebrew
                ? {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton type="submit" aria-label="search">
                          <SearchIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }
                : {
                    startAdornment: (
                      <InputAdornment position="start">
                        <IconButton type="submit" aria-label="search">
                          <SearchIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }),
            }}
          />
        </Box>
      </Paper>
      <Button
        type="button"
        variant="outlined"
        color="primary"
        disabled={!searchValue.trim()}
        onClick={() => goToSearch(null)}
        sx={{
          height: 40,
          px: 2,
          borderRadius: 1,
          whiteSpace: 'nowrap',
          fontWeight: 500,
          textTransform: 'none',
          flexShrink: 0,
          width: { xs: '100%', sm: 'auto' },
        }}>
        {t('Search all tractates')}
      </Button>
    </Box>
  );
};

export default SearchBar;
